import type { Coordinate, NearbyItem } from '../types';

/** Straight-line (haversine) distance in miles. */
export function distanceInMiles(origin: Coordinate, destination: Coordinate) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(destination.lat - origin.lat);
  const longitudeDelta = radians(destination.lng - origin.lng);
  const originLatitude = radians(origin.lat);
  const destinationLatitude = radians(destination.lat);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(originLatitude) *
      Math.cos(destinationLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

/**
 * Keep results local, but never leave the user with nothing.
 * Try a 3 mile radius, then 5, then 8. If nothing is within 8 miles, widen to
 * the closest result (rounded up to the next half mile). The radius used is
 * returned so the UI can say when the search was widened.
 */
export function selectNearby<T>(
  candidates: NearbyItem<T>[],
  selectedNeighborhood: string,
): { items: NearbyItem<T>[]; radiusMiles: number | null } {
  if (selectedNeighborhood === 'All San Francisco') {
    return { items: candidates, radiusMiles: null };
  }

  for (const radiusMiles of [3, 5, 8]) {
    const items = candidates.filter((candidate) => candidate.distanceMiles <= radiusMiles);
    if (items.length) return { items, radiusMiles };
  }

  if (!candidates.length) return { items: [], radiusMiles: 3 };
  const closestDistance = Math.min(...candidates.map((candidate) => candidate.distanceMiles));
  const radiusMiles = Math.ceil(closestDistance * 2) / 2;
  return {
    items: candidates.filter((candidate) => candidate.distanceMiles <= radiusMiles),
    radiusMiles,
  };
}
