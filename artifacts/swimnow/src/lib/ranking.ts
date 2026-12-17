import { guestPools } from '../data/hotelPools';
import { cityCenter, neighborhoodCenters } from '../data/searchOptions';
import type { Persona, Pool, ScoredPool } from '../types';
import { distanceInMiles, selectNearby } from './geo';

/**
 * How SwimNow ranks sessions.
 *
 * A session is a candidate only if it is on the chosen day (or the next day,
 * for a window that crosses midnight), is offered to the chosen persona, and
 * overlaps the chosen time window. Candidates are scored, kept local with
 * selectNearby, and the top 8 are shown.
 *
 *   score = timeFit * 5 + distanceFit + priceFit + personaFit * 0.35 + confidenceFit
 *
 * - timeFit (0 to 1): share of the user's window the session covers. It carries
 *   the most weight, because a swim that doesn't fit the user's time is no use.
 * - distanceFit (0 to 2): 2 at the neighborhood center, falling to 0 at 8 miles.
 * - priceFit (0 to 1): cheaper is better; free or members-only scores 0.35.
 * - personaFit: one point for each badge this persona cares about (below).
 * - confidenceFit: Verified 1, Sample 0.5, Unconfirmed 0, so checked data wins ties.
 */
export const TIME_FIT_WEIGHT = 5;
export const PERSONA_BADGE_WEIGHT = .35;
export const MAX_RESULTS = 8;

/** Badges that make a session a better fit for each persona. */
export const personaBadges: Record<Persona, string[]> = {
  Parent: ['Shallow area', 'Lifeguard', 'Family swim'],
  'Older swimmer': ['Heated', 'Senior-friendly', 'Water exercise class'],
  'Recreational swimmer': ['Lap swim', 'Lap friendly'],
};

export type RankingQuery = {
  persona: Persona;
  neighborhood: string;
  day: string;
  /** True when the end time is earlier than the start time (e.g. 10 PM to 1 AM). */
  crossesMidnight: boolean;
  /** Decimal hours; windowEnd has 24 added when the window crosses midnight. */
  windowStart: number;
  windowEnd: number;
  windowLength: number;
  validTimeRange: boolean;
};

export function rankPools(
  searchPools: Pool[],
  { persona, neighborhood, day, crossesMidnight, windowStart, windowEnd, windowLength, validTimeRange }: RankingQuery,
): { items: ScoredPool[]; radiusMiles: number | null } {
  if (!validTimeRange) {
    return { items: [], radiusMiles: 3 };
  }

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const nextDay = dayNames[(dayNames.indexOf(day) + 1) % dayNames.length];
  const origin = neighborhoodCenters[neighborhood] ?? cityCenter;
  const candidates: ScoredPool[] = searchPools.flatMap((pool) => {
    const dayOffset = pool.day === day ? 0 : crossesMidnight && pool.day === nextDay ? 24 : null;
    if (dayOffset === null || !pool.personas.includes(persona)) return [];

    const sessionStart = pool.start + dayOffset;
    const sessionEnd = pool.end + dayOffset;
    const overlapMinutes = Math.max(
      0,
      Math.min(sessionEnd, windowEnd) - Math.max(sessionStart, windowStart),
    );
    if (overlapMinutes === 0) return [];

    const distanceMiles = distanceInMiles(origin, pool);
    const timeFit = overlapMinutes / windowLength;
    const personaFit = pool.badges.filter((badge) => personaBadges[persona].includes(badge)).length;
    const priceFit = pool.numericPrice ? Math.max(0, 1 - pool.numericPrice / 50) : .35;
    const confidenceFit = pool.status === 'Verified' ? 1 : pool.status === 'Sample' ? .5 : 0;
    const distanceFit = Math.max(0, 2 - distanceMiles / 4);
    const score =
      timeFit * TIME_FIT_WEIGHT +
      distanceFit +
      priceFit +
      personaFit * PERSONA_BADGE_WEIGHT +
      confidenceFit;

    return [{ pool, score, distanceMiles }];
  });

  const nearby = selectNearby(
    candidates.map((item) => ({ item, distanceMiles: item.distanceMiles })),
    neighborhood,
  );
  const items = nearby.items
    .map(({ item }) => item)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS);
  return { items, radiusMiles: nearby.radiusMiles };
}

/** Guests-only hotel pools near the chosen neighborhood, closest first. Not scored. */
export function findGuestPools(neighborhood: string) {
  const origin = neighborhoodCenters[neighborhood] ?? cityCenter;
  const candidates = guestPools.map((item) => ({
    item,
    distanceMiles: distanceInMiles(origin, item),
  }));
  const nearby = selectNearby(candidates, neighborhood);
  const items = nearby.items
    .sort((a, b) => a.distanceMiles - b.distanceMiles)
    .map(({ item, distanceMiles }) => ({ ...item, distanceMiles }));
  return { items, radiusMiles: nearby.radiusMiles };
}
