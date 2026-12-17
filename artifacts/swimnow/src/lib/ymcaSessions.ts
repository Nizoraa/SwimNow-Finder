import { ymcaBranchDetails } from '../data/ymcaBranches';
import { ymcaScheduleMeta, ymcaScheduleSessions } from '../data/ymcaSchedule';
import type { Persona, Pool } from '../types';
import { decimalHour, formatRecparkDate } from './time';

/**
 * YMCA sessions for one date, from the weekly snapshot in data/ymcaSchedule.ts.
 * Dates outside the snapshot's range return nothing rather than old times.
 */
export function mapYmcaSessions(date: string): Pool[] {
  if (date < ymcaScheduleMeta.validFrom || date > ymcaScheduleMeta.validTo) return [];

  return ymcaScheduleSessions.filter((session) => session.date === date).flatMap((session) => {
    const branch = ymcaBranchDetails[session.branchName];
    if (!branch) return [];

    const activity = session.activityName;
    const lowerActivity = activity.toLowerCase();
    const isLap = lowerActivity.startsWith('lap swim');
    const category = isLap ? 'Lap swim' : 'Recreation swim';
    const personas: Persona[] = isLap
      ? ['Recreational swimmer', 'Older swimmer']
      : ['Recreational swimmer', 'Parent', 'Older swimmer'];
    const weekday = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: 'UTC',
    }).format(new Date(`${session.date}T12:00:00Z`));

    return [{
      id: session.id,
      name: session.branchName,
      ...branch,
      venue: 'YMCA',
      access: `Members · ${category}`,
      day: weekday,
      date: session.date,
      start: decimalHour(session.startTime),
      end: decimalHour(session.endTime),
      price: 'Members; call about guest access',
      numericPrice: 0,
      badges: session.laneLabel ? [category, session.laneLabel] : [category],
      status: 'Verified',
      verified: formatRecparkDate(ymcaScheduleMeta.checkedOn, { month: 'short', day: 'numeric', year: 'numeric' }),
      personas,
      note: ymcaScheduleMeta.sourceNote,
    }];
  });
}
