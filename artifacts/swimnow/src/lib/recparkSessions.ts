import type { RecparkStatusSnapshot } from '@workspace/api-client-react';
import { recparkMeta, recparkPools } from '../data/recparkSchedule';
import { parsedRecparkSessions, type RecparkDay, type RecparkSessionType } from '../data/recparkScheduleParser';
import type { Persona, Pool } from '../types';
import { formatRecparkDate, nextDateForDay, weekdayNumbers } from './time';

/** Card badges for each Rec & Park session type. These also feed the persona score. */
export const recparkBadges: Record<RecparkSessionType, string[]> = {
  lap: ['Lap swim'],
  youth_lap: ['Lap swim', 'Family swim'],
  family: ['Family swim', 'Lifeguard'],
  parent_tot: ['Family swim', 'Shallow area', 'Lifeguard'],
  senior: ['Senior-friendly'],
  exercise: ['Water exercise class', 'Senior-friendly'],
};
/** Which personas see each Rec & Park session type. */
export const recparkPersonas: Record<RecparkSessionType, Persona[]> = {
  lap: ['Recreational swimmer', 'Older swimmer'],
  youth_lap: ['Recreational swimmer', 'Parent'],
  family: ['Recreational swimmer', 'Parent'],
  parent_tot: ['Parent'],
  senior: ['Older swimmer'],
  exercise: ['Older swimmer'],
};
/**
 * Turns the transcribed Rec & Park schedule into dated sessions for the chosen
 * day (and the next day when the time window crosses midnight).
 *
 * Freshness rules, using the server's daily check (`snapshot`):
 * - A pool whose official page shows a new or changed schedule PDF is marked
 *   Unconfirmed and links to the new PDF.
 * - If checks have failed for more than 2 days, the pool is marked Unconfirmed.
 * - After a holiday schedule's end date, sessions are marked Unconfirmed.
 * Citywide closures, early closes and per-session exceptions are applied here.
 */
export function buildRecparkSessions(day: RecparkDay, includeNextDay = false, snapshot: RecparkStatusSnapshot | null = null) {
  const selectedDate = nextDateForDay(day);
  const nextDay = (Object.entries(weekdayNumbers).find(([, value]) => value === (weekdayNumbers[day] + 1) % 7)?.[0] as RecparkDay);
  const nextDate = new Date(`${selectedDate}T12:00:00Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  const datesByDay = new Map<RecparkDay, string>([[day, selectedDate]]);
  if (includeNextDay) datesByDay.set(nextDay, nextDate.toISOString().slice(0, 10));
  const poolById = new Map<string, (typeof recparkPools)[number]>(recparkPools.map((pool) => [pool.id, pool]));
  return parsedRecparkSessions.flatMap((session): Pool[] => {
    const date = datesByDay.get(session.day);
    if (!date || recparkMeta.citywideClosures.some((entry) => entry.date === date)) return [];
    const location = poolById.get(session.poolId);
    if (!location) throw new Error(`Missing Rec & Park pool ${session.poolId}`);
    if (date < location.validFrom || session.closedDates.includes(date) || (session.onlyDates.length > 0 && !session.onlyDates.includes(date))) return [];
    let startMinutes = Number(session.start.slice(0, 2)) * 60 + Number(session.start.slice(3));
    let endMinutes = Number(session.end.slice(0, 2)) * 60 + Number(session.end.slice(3));
    const earlyClose = recparkMeta.citywideEarlyClose.find((entry) => entry.date === date)?.closeAt;
    if (earlyClose) {
      const closeMinutes = Number(earlyClose.slice(0, 2)) * 60 + Number(earlyClose.slice(3));
      if (startMinutes >= closeMinutes) return [];
      endMinutes = Math.min(endMinutes, closeMinutes);
    }
    if (endMinutes <= startMinutes) return [];
    const expired = date > location.validTo;
    const poolCheck = snapshot?.pools.find((item) => item.poolId === location.id);
    const checkAge = poolCheck?.lastSuccessAt ? Date.now() - new Date(poolCheck.lastSuccessAt).getTime() : Infinity;
    const hasRecentSuccess = checkAge <= 2 * 24 * 60 * 60 * 1000;
    const effectiveStatus = poolCheck?.status === 'check_failed' && hasRecentSuccess
      ? poolCheck.lastSuccessStatus
      : poolCheck?.status;
    const updatedSchedule = effectiveStatus === 'new_schedule_posted' || effectiveStatus === 'schedule_changed';
    let status: Pool['status'] = expired ? 'Unconfirmed' : 'Verified';
    let sourceUrl = location.sourceUrl;
    let note = expired
      ? `Holiday schedule ended ${formatRecparkDate(location.validTo, { month: 'short', day: 'numeric', year: 'numeric' })}; check the pool's current schedule`
      : ['Official Rec & Park schedule', session.exceptions].filter(Boolean).join(' · ');
    if (poolCheck?.status === 'check_failed' && !hasRecentSuccess) {
      status = 'Unconfirmed';
      note = "Couldn't reach Rec & Park to check this schedule";
    } else if (updatedSchedule) {
      const document = poolCheck?.newDocuments[0];
      const label = document?.label ?? 'updated PDF';
      status = 'Unconfirmed';
      note = `Rec & Park posted an updated schedule (${label}) — times here may be out of date`;
      sourceUrl = document?.url ?? location.sourceUrl;
    }
    const checkedDate = poolCheck?.status === 'check_failed' && hasRecentSuccess
      ? poolCheck.lastSuccessAt
      : poolCheck?.lastSuccessAt;
    if (effectiveStatus === 'current' && !expired) status = 'Verified';
    return [{
      id: `${session.poolId}-${session.day}-${session.start}-${session.lineIndex}`,
      name: location.name,
      address: location.address,
      lat: location.lat,
      lng: location.lng,
      venue: 'Rec & Park',
      access: `Public · ${session.label}`,
      day: session.day,
      date,
      start: startMinutes / 60,
      end: endMinutes / 60,
      price: '$8 adult · $2 youth',
      numericPrice: recparkMeta.fees.adult,
      badges: [...recparkBadges[session.type], 'Heated'],
      status,
      verified: checkedDate
        ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(checkedDate))
        : formatRecparkDate(recparkMeta.checkedAt, { month: 'short', day: 'numeric', year: 'numeric' }),
      personas: recparkPersonas[session.type],
      note,
      sourceUrl,
    }];
  });
}
