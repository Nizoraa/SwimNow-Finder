import type { RecparkDay } from '../data/recparkScheduleParser';

/** 13.5 -> "1:30PM". Hours past 24 wrap, for windows that cross midnight. */
export const displayHour = (hour: number) => {
  const normalized = hour % 24;
  const suffix = normalized >= 12 ? 'PM' : 'AM';
  const wholeHour = Math.floor(normalized);
  const shown = wholeHour % 12 || 12;
  const minutes = Math.round((normalized - wholeHour) * 60);
  return `${shown}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}${suffix}`;
};
/** "13:30" -> 13.5 */
export const decimalHour = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours + minutes / 60;
};
/** Formats a YYYY-MM-DD date. Uses noon UTC so the day never shifts with time zone. */
export const formatRecparkDate = (value: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
export const weekdayNumbers: Record<RecparkDay, number> = {
  Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6,
};
/** The next date (today included, in Pacific time) that falls on the given weekday, as YYYY-MM-DD. */
export function nextDateForDay(day: RecparkDay, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const date = new Date(Date.UTC(value('year'), value('month') - 1, value('day')));
  const daysAhead = (weekdayNumbers[day] - date.getUTCDay() + 7) % 7;
  date.setUTCDate(date.getUTCDate() + daysAhead);
  return date.toISOString().slice(0, 10);
}
