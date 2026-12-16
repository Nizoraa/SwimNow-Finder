import { recparkSessionLines } from './recparkSchedule';

export type RecparkDay = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
export type RecparkSessionType = 'lap' | 'senior' | 'family' | 'parent_tot' | 'exercise' | 'youth_lap';

export type RecparkSession = {
  poolId: string;
  day: RecparkDay;
  start: string;
  end: string;
  type: RecparkSessionType;
  label: string;
  closedDates: string[];
  onlyDates: string[];
  exceptions: string;
  lineIndex: number;
};

const days: Record<string, RecparkDay> = {
  Sun: 'Sunday',
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};
const sessionTypes = new Set<RecparkSessionType>(['lap', 'senior', 'family', 'parent_tot', 'exercise', 'youth_lap']);

function parseDates(value = '') {
  return value.split(',').map((date) => date.trim()).filter(Boolean);
}

export function parseRecparkSessions(input = recparkSessionLines): RecparkSession[] {
  return input.split('\n').flatMap((rawLine, lineIndex) => {
    const line = rawLine.trim();
    if (!line) return [];

    const [poolId, dayCode, start, end, rawType, label, closedDates, onlyDates, exceptions] = line.split('|');
    const day = days[dayCode];
    if (!poolId || !day || !start || !end || !label || !sessionTypes.has(rawType as RecparkSessionType)) {
      throw new Error(`Invalid Rec & Park schedule line ${lineIndex + 1}: ${line}`);
    }

    return [{
      poolId,
      day,
      start,
      end,
      type: rawType as RecparkSessionType,
      label,
      closedDates: parseDates(closedDates),
      onlyDates: parseDates(onlyDates),
      exceptions: exceptions?.trim() ?? '',
      lineIndex,
    }];
  });
}

export const parsedRecparkSessions = parseRecparkSessions();
