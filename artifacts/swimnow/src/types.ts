// Shared types for the SwimNow front end.

/** The three swimmer types the finder ranks for. */
export type Persona = 'Recreational swimmer' | 'Parent' | 'Older swimmer';
export type VenueType = 'Hotel day pass' | 'Rec & Park' | 'YMCA';
export type Coordinate = { lat: number; lng: number };
/**
 * One bookable swim session. Every source (hotel day pass, Rec & Park, YMCA)
 * is normalized into this shape so the ranking code treats them the same way.
 * `start` and `end` are decimal hours in Pacific time (13.5 = 1:30 PM).
 * `status` is the confidence label shown on each card: Verified (checked
 * against the official source), Sample (hand-entered example data) or
 * Unconfirmed (the source changed, could not be reached, or the schedule ended).
 */
export type Pool = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  venue: VenueType;
  access: string;
  day: string;
  start: number;
  end: number;
  price: string;
  numericPrice: number;
  address: string;
  badges: string[];
  status: 'Verified' | 'Sample' | 'Unconfirmed';
  verified: string;
  personas: Persona[];
  note?: string;
  sourceUrl?: string;
  date?: string;
};

export type NearbyItem<T> = { item: T; distanceMiles: number };
export type ScoredPool = { pool: Pool; score: number; distanceMiles: number };
