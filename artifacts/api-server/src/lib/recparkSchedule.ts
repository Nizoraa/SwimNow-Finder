import { createHash } from "node:crypto";
import { asc, desc } from "drizzle-orm";
import {
  db,
  recparkScheduleChecksTable,
  type RecparkDocument,
  type RecparkStatus,
} from "@workspace/db";
import { GetRecparkStatusResponse } from "@workspace/api-zod";
import { logger } from "./logger";

const TIME_ZONE = "America/Los_Angeles";
const USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const IGNORED_DOCUMENTS = new Set([19018, 19019, 19020]);
const FACILITIES: Record<string, { url: string; known: number[]; inUse: number[] }> = {
  balboa: { url: "https://recpark.sf.gov/Facilities/Facility/Details/Balboa-Pool-212", known: [29796, 30649], inUse: [30649] },
  coffman: { url: "https://recpark.sf.gov/Facilities/Facility/Details/Coffman-Pool-213", known: [29798, 30658], inUse: [30658] },
  garfield: { url: "https://recpark.sf.gov/Facilities/Facility/Details/Garfield-Pool-214", known: [29799, 30659], inUse: [30659] },
  hamilton: { url: "https://recpark.sf.gov/Facilities/Facility/Details/Hamilton-Pool-215", known: [29800, 30660], inUse: [30660] },
  mlk: { url: "https://recpark.sf.gov/Facilities/Facility/Details/Martin-Luther-King-Jr-Pool-216", known: [30210, 30670], inUse: [30670] },
  mission: { url: "https://recpark.sf.gov/Facilities/Facility/Details/Mission-Community-Pool-217", known: [], inUse: [] },
  "north-beach": { url: "https://recpark.sf.gov/Facilities/Facility/Details/North-Beach-Pool-218", known: [29953, 29954, 30661, 30662], inUse: [30661, 30662] },
  rossi: { url: "https://recpark.sf.gov/Facilities/Facility/Details/Rossi-Pool-219", known: [29804, 30663], inUse: [30663] },
  sava: { url: "https://recpark.sf.gov/Facilities/Facility/Details/Sava-Pool-220", known: [30664], inUse: [30664] },
};
type StoredCheck = typeof recparkScheduleChecksTable.$inferSelect;
type LinkInfo = RecparkDocument;

function pacificParts(date: Date) {
  return Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date).map((part) => [part.type, part.value]));
}

function plainText(value: string) {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function findClosureSentence(html: string) {
  const text = plainText(html).split(/\bRelated Links\b/i)[0];
  const sentences = text.match(/[^.!?]+[.!?]?/g) ?? [];
  return sentences.map((sentence) => sentence.trim()).filter((sentence) =>
    /\b(closed|closure|maintenance|reopen|reopening|will reopen)\b/i.test(sentence),
  ).filter((sentence) => !/\breport(?: a)? maintenance (?:or vandalism )?issue\b|\bmaintenance building\b/i.test(sentence))
    .join(" ").slice(0, 1200) || null;
}

function extractDocuments(html: string, pageUrl: string): LinkInfo[] {
  const documents: LinkInfo[] = [];
  const anchors = html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi);
  for (const anchor of anchors) {
    const href = anchor[1].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1]?.replace(/&amp;/g, "&");
    const id = href?.match(/\/DocumentCenter\/View\/(\d+)/i)?.[1];
    if (!href || !id || IGNORED_DOCUMENTS.has(Number(id))) continue;
    documents.push({ id: Number(id), label: plainText(anchor[2]) || `Document ${id}`, url: new URL(href, pageUrl).toString() });
  }
  return documents;
}

async function fetchWithRetry(url: string): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/pdf,*/*" },
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Unknown fetch error");
}

function previousChecksByPool(rows: StoredCheck[]) {
  const map = new Map<string, StoredCheck[]>();
  for (const row of rows) map.set(row.poolId, [...(map.get(row.poolId) ?? []), row]);
  return map;
}

async function checkPool(poolId: string, previous: StoredCheck[], checkedAt: Date) {
  const config = FACILITIES[poolId];
  const previousGood = previous.filter((row) => row.status !== "check_failed").sort((a, b) => b.checkedAt.getTime() - a.checkedAt.getTime())[0];
  const baseline = previous.filter((row) => row.status !== "check_failed").sort((a, b) => a.checkedAt.getTime() - b.checkedAt.getTime())[0]?.hashes ?? {};
  let documents: LinkInfo[] = [];
  let closureSentence: string | null = previousGood?.closureSentence ?? null;
  const hashes: Record<string, string> = {};
  try {
    const pageResponse = await fetchWithRetry(config.url);
    const html = await pageResponse.text();
    if (html.length < 100) throw new Error("Facility page response was too short to parse");
    documents = extractDocuments(html, pageResponse.url || config.url);
    closureSentence = findClosureSentence(html);

    await Promise.all(config.inUse.map(async (documentId) => {
      const response = await fetchWithRetry(`https://recpark.sf.gov/DocumentCenter/View/${documentId}`);
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length < 100 || new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") {
        throw new Error(`Document ${documentId} did not return a readable PDF`);
      }
      hashes[String(documentId)] = createHash("sha256").update(bytes).digest("hex");
    }));

    const newDocuments = documents.filter((document) => !config.known.includes(document.id));
    const missingInUse = config.inUse.some((documentId) => !documents.some((document) => document.id === documentId));
    const changedHash = config.inUse.some((documentId) => baseline[String(documentId)] && baseline[String(documentId)] !== hashes[String(documentId)]);
    const status: RecparkStatus = newDocuments.length
      ? "new_schedule_posted"
      : missingInUse || changedHash
        ? "schedule_changed"
        : "current";
    return {
      poolId, status, checkedAt, lastSuccessAt: checkedAt, lastSuccessStatus: status,
      newDocuments, closureSentence, hashes, error: null,
    };
  } catch (error) {
    return {
      poolId, status: "check_failed" as const, checkedAt,
      lastSuccessAt: previousGood?.lastSuccessAt ?? previousGood?.checkedAt ?? null,
      lastSuccessStatus: previousGood?.status ?? null,
      newDocuments: previousGood?.newDocuments ?? documents.filter((document) => !config.known.includes(document.id)),
      closureSentence, hashes: Object.keys(hashes).length ? hashes : previousGood?.hashes ?? {},
      error: error instanceof Error ? error.message : "Unknown Rec & Park check error",
    };
  }
}

let started = false;
let lastScheduledDate: string | null = null;
let runInFlight: Promise<void> | null = null;

export async function runRecparkScheduleCheck() {
  if (runInFlight) return runInFlight;
  runInFlight = (async () => {
    const checkedAt = new Date();
    try {
      const history = await db.select().from(recparkScheduleChecksTable).orderBy(asc(recparkScheduleChecksTable.checkedAt));
      const byPool = previousChecksByPool(history);
      const results = await Promise.all(Object.keys(FACILITIES).map((poolId) =>
        checkPool(poolId, byPool.get(poolId) ?? [], checkedAt),
      ));
      await db.insert(recparkScheduleChecksTable).values(results);
      for (const result of results) {
        if (result.status === "check_failed") logger.warn({ poolId: result.poolId, error: result.error }, "Rec & Park schedule check failed");
      }
      logger.info({ pools: results.length, checkedAt }, "Completed Rec & Park schedule cross-check");
    } catch (error) {
      logger.error({ err: error }, "Could not save Rec & Park schedule check");
    } finally {
      runInFlight = null;
    }
  })();
  return runInFlight;
}

function shouldRunDaily(date: Date) {
  const parts = pacificParts(date);
  const localDate = `${parts.year}-${parts.month}-${parts.day}`;
  if (parts.hour !== "06" || Number(parts.minute) >= 5 || localDate === lastScheduledDate) return false;
  lastScheduledDate = localDate;
  return true;
}

export function startRecparkScheduleCheck() {
  if (started) return;
  started = true;
  const now = new Date();
  if (shouldRunDaily(now)) void runRecparkScheduleCheck();
  void (async () => {
    try {
      const [latest] = await db.select({ checkedAt: recparkScheduleChecksTable.checkedAt })
        .from(recparkScheduleChecksTable)
        .orderBy(desc(recparkScheduleChecksTable.checkedAt))
        .limit(1);
      if (!latest || Date.now() - latest.checkedAt.getTime() > 24 * 60 * 60 * 1000) {
        const parts = pacificParts(new Date());
        lastScheduledDate = `${parts.year}-${parts.month}-${parts.day}`;
        await runRecparkScheduleCheck();
      }
    } catch (error) {
      logger.error({ err: error }, "Could not determine Rec & Park schedule check age");
      await runRecparkScheduleCheck();
    }
  })();
  const timer = setInterval(() => {
    if (shouldRunDaily(new Date())) void runRecparkScheduleCheck();
  }, 60_000);
  timer.unref();
}

export async function getRecparkStatusSnapshot() {
  const history = await db.select().from(recparkScheduleChecksTable).orderBy(desc(recparkScheduleChecksTable.checkedAt));
  const latestByPool = new Map<string, StoredCheck>();
  for (const row of history) if (!latestByPool.has(row.poolId)) latestByPool.set(row.poolId, row);
  const lastCheckedAt = history[0]?.checkedAt ?? null;
  return GetRecparkStatusResponse.parse({
    lastCheckedAt,
    pools: [...latestByPool.values()].map((row) => ({
      poolId: row.poolId,
      status: row.status,
      checkedAt: row.checkedAt,
      lastSuccessAt: row.lastSuccessAt,
      lastSuccessStatus: row.lastSuccessStatus,
      newDocuments: row.newDocuments,
      closureSentence: row.closureSentence,
      hashes: row.hashes,
      error: row.error,
    })),
  });
}

export type RecparkStatusSnapshot = Awaited<ReturnType<typeof getRecparkStatusSnapshot>>;
