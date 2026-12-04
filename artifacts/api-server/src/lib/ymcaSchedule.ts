import { and, eq } from "drizzle-orm";
import {
  db,
  ymcaScheduleSessionsTable,
  ymcaScheduleStateTable,
} from "@workspace/db";
import {
  GetYmcaScheduleResponse,
  type YmcaPoolSession,
  type YmcaScheduleResponse,
} from "@workspace/api-zod";
import { logger } from "./logger";

const TIME_ZONE = "America/Los_Angeles";
const SOURCE_ID = "ymca-sf";
const SOURCE_URL =
  "https://www.ymcasf.org/program/group-swim-lesson/#schedule";
const UPACE_API_URL = "https://upace.app/api/equipment/schedules/unauth";
const MAX_CACHE_AGE_MS = 4 * 24 * 60 * 60 * 1000;

const DAY_NAMES: Record<string, YmcaPoolSession["day"]> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

const SF_BRANCHES = new Set([
  "Chinatown YMCA",
  "Embarcadero YMCA",
  "Stonestown Family YMCA",
]);

type UpaceSlot = {
  day_of_week?: unknown;
  start_time?: unknown;
  end_time?: unknown;
  id?: unknown;
};

type UpaceEquipment = {
  id?: unknown;
  facility?: unknown;
  name?: unknown;
  room_name?: unknown;
};

type UpaceScheduleRow = {
  equipment?: UpaceEquipment;
  slots?: UpaceSlot[];
};

type UpaceResponse = {
  success?: unknown;
  schedule?: unknown;
};

type FetchedSchedule = {
  weekStart: string;
  sessions: YmcaPoolSession[];
};

let started = false;
let lastScheduledDate: string | null = null;
let refreshInFlight: Promise<void> | null = null;

function getPacificParts(date: Date): Record<string, string> {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

function getScheduleWeek() {
  const parts = getPacificParts(new Date());
  const date = new Date(
    Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)),
  );
  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);

  const weekStart = date.toISOString().slice(0, 10);
  date.setUTCDate(date.getUTCDate() + 6);
  return { weekStart, weekEnd: date.toISOString().slice(0, 10) };
}

function isSwimActivity(name: string) {
  const normalized = name.trim().toLowerCase();
  if (normalized.includes("lesson") || normalized.includes("team")) return false;
  if (normalized.includes("closed")) return false;

  return /^(lap swim|rec swim|recreation swim|recreational swim|pool\s*-\s*rec swim|water walking|pool\s*-\s*water walking)(\b|\s*\()/i.test(
    name.trim(),
  );
}

function normalizeSessions(rows: UpaceScheduleRow[]): YmcaPoolSession[] {
  const sessions: YmcaPoolSession[] = [];

  for (const row of rows) {
    const equipment = row.equipment;
    const branchName =
      typeof equipment?.facility === "string" ? equipment.facility.trim() : "";
    const activityName =
      typeof equipment?.name === "string" ? equipment.name.trim() : "";
    const roomName =
      typeof equipment?.room_name === "string"
        ? equipment.room_name.trim()
        : "";

    if (
      !SF_BRANCHES.has(branchName) ||
      !activityName ||
      !isSwimActivity(activityName)
    ) {
      continue;
    }

    for (const slot of row.slots ?? []) {
      const day =
        typeof slot.day_of_week === "string"
          ? DAY_NAMES[slot.day_of_week]
          : undefined;
      const startTime =
        typeof slot.start_time === "string" ? slot.start_time : "";
      const endTime = typeof slot.end_time === "string" ? slot.end_time : "";
      if (
        !day ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime)
      ) {
        continue;
      }

      const rawId =
        typeof slot.id === "string" || typeof slot.id === "number"
          ? String(slot.id)
          : `${equipment?.id ?? branchName}-${activityName}-${day}-${startTime}`;

      sessions.push({
        id: `ymca-${rawId}`,
        branchName,
        activityName,
        roomName,
        day,
        startTime,
        endTime,
      });
    }
  }

  const dayOrder = Object.values(DAY_NAMES);
  return sessions.sort(
    (a, b) =>
      dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day) ||
      a.startTime.localeCompare(b.startTime) ||
      a.branchName.localeCompare(b.branchName),
  );
}

async function fetchSchedule(): Promise<FetchedSchedule> {
  const { weekStart, weekEnd } = getScheduleWeek();
  const url = new URL(UPACE_API_URL);
  url.search = new URLSearchParams({
    facility_id: "",
    equipment_type_id: "13",
    start_date: weekStart,
    end_date: weekEnd,
    exclude_if_closed_or_cancelled: "true",
    exclude_past_classes: "true",
    university_id: "103",
  }).toString();

  const response = await fetch(url, {
    headers: { "X-SOURCE": "SCHEDULE" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`YMCA schedule source returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as UpaceResponse;
  if (payload.success !== true || !Array.isArray(payload.schedule)) {
    throw new Error("YMCA schedule source returned an unexpected response");
  }

  const sessions = normalizeSessions(payload.schedule as UpaceScheduleRow[]);
  if (sessions.length === 0) {
    throw new Error("YMCA schedule source returned no San Francisco swim times");
  }

  return { weekStart, sessions };
}

async function recordRefreshFailure(error: unknown) {
  const attemptedAt = new Date();
  const message =
    error instanceof Error ? error.message : "Unknown YMCA schedule error";

  try {
    await db
      .insert(ymcaScheduleStateTable)
      .values({
        source: SOURCE_ID,
        weekStart: null,
        lastCheckedAt: null,
        lastAttemptAt: attemptedAt,
        lastError: message,
        sourceUrl: SOURCE_URL,
        sessionCount: 0,
      })
      .onConflictDoUpdate({
        target: ymcaScheduleStateTable.source,
        set: { lastAttemptAt: attemptedAt, lastError: message },
      });
  } catch (databaseError) {
    logger.error(
      { err: databaseError },
      "Could not save the YMCA refresh failure status",
    );
  }
}

export async function refreshYmcaSchedule() {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const fetched = await fetchSchedule();
      const checkedAt = new Date();
      const sessionRows = fetched.sessions.map((session) => ({
        ...session,
        source: SOURCE_ID,
        weekStart: fetched.weekStart,
      }));

      await db.transaction(async (transaction) => {
        await transaction
          .delete(ymcaScheduleSessionsTable)
          .where(eq(ymcaScheduleSessionsTable.source, SOURCE_ID));
        await transaction
          .insert(ymcaScheduleSessionsTable)
          .values(sessionRows);
        await transaction
          .insert(ymcaScheduleStateTable)
          .values({
            source: SOURCE_ID,
            weekStart: fetched.weekStart,
            lastCheckedAt: checkedAt,
            lastAttemptAt: checkedAt,
            lastError: null,
            sourceUrl: SOURCE_URL,
            sessionCount: sessionRows.length,
          })
          .onConflictDoUpdate({
            target: ymcaScheduleStateTable.source,
            set: {
              weekStart: fetched.weekStart,
              lastCheckedAt: checkedAt,
              lastAttemptAt: checkedAt,
              lastError: null,
              sourceUrl: SOURCE_URL,
              sessionCount: sessionRows.length,
            },
          });
      });

      logger.info(
        { sessions: sessionRows.length, weekStart: fetched.weekStart },
        "Refreshed YMCA pool schedule in PostgreSQL",
      );
    } catch (error) {
      logger.error({ err: error }, "YMCA schedule refresh failed");
      await recordRefreshFailure(error);
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function shouldRunScheduledRefresh(date: Date) {
  const parts = getPacificParts(date);
  const scheduledDay = parts.weekday === "Mon" || parts.weekday === "Thu";
  const inRunWindow = parts.hour === "06" && Number(parts.minute) < 5;
  const localDate = `${parts.year}-${parts.month}-${parts.day}`;

  if (!scheduledDay || !inRunWindow || localDate === lastScheduledDate) {
    return false;
  }

  lastScheduledDate = localDate;
  return true;
}

export function startYmcaScheduleRefresh() {
  if (started) return;
  started = true;

  const now = new Date();
  if (shouldRunScheduledRefresh(now)) {
    const parts = getPacificParts(now);
    lastScheduledDate = `${parts.year}-${parts.month}-${parts.day}`;
  }

  void refreshYmcaSchedule();

  const timer = setInterval(() => {
    if (shouldRunScheduledRefresh(new Date())) {
      void refreshYmcaSchedule();
    }
  }, 60_000);
  timer.unref();
}

export async function getYmcaScheduleSnapshot(): Promise<YmcaScheduleResponse> {
  const [state] = await db
    .select()
    .from(ymcaScheduleStateTable)
    .where(eq(ymcaScheduleStateTable.source, SOURCE_ID))
    .limit(1);

  if (!state?.lastCheckedAt || !state.weekStart) {
    return GetYmcaScheduleResponse.parse({
      status: refreshInFlight ? "refreshing" : "unavailable",
      lastCheckedAt: null,
      weekStart: null,
      sourceUrl: SOURCE_URL,
      sessions: [],
    });
  }

  const sessions = await db
    .select({
      id: ymcaScheduleSessionsTable.id,
      branchName: ymcaScheduleSessionsTable.branchName,
      activityName: ymcaScheduleSessionsTable.activityName,
      roomName: ymcaScheduleSessionsTable.roomName,
      day: ymcaScheduleSessionsTable.day,
      startTime: ymcaScheduleSessionsTable.startTime,
      endTime: ymcaScheduleSessionsTable.endTime,
    })
    .from(ymcaScheduleSessionsTable)
    .where(
      and(
        eq(ymcaScheduleSessionsTable.source, SOURCE_ID),
        eq(ymcaScheduleSessionsTable.weekStart, state.weekStart),
      ),
    );

  const isStale =
    state.lastError !== null ||
    Date.now() - state.lastCheckedAt.getTime() > MAX_CACHE_AGE_MS;
  return GetYmcaScheduleResponse.parse({
    status: isStale ? "stale" : "live",
    lastCheckedAt: state.lastCheckedAt,
    weekStart: new Date(`${state.weekStart}T00:00:00.000Z`),
    sourceUrl: state.sourceUrl,
    sessions,
  });
}
