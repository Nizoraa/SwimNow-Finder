import { LockKeyhole } from 'lucide-react';
import type { GuestPool } from '../data/hotelPools';

/**
 * A hotel pool that only room guests can use. Shown below the ranked results,
 * never mixed into them, with a fixed "Unconfirmed" label because these
 * listings are checked by hand.
 */
export function GuestPoolCard({
  pool,
  showDistance,
}: {
  pool: GuestPool & { distanceMiles: number };
  showDistance: boolean;
}) {
  return (
    <article className="guest-card" data-testid={`card-guests-${pool.id}`}>
      <div className="guest-card-topline">
        <h3>{pool.name}</h3>
        <span className="guest-status">
          <LockKeyhole size={13} aria-hidden="true" />
          Guests only
        </span>
      </div>
      <p className="guest-address">
        {pool.address}
        {showDistance ? ` · ${pool.distanceMiles.toFixed(1)} mi` : ''}
      </p>
      <p className="guest-access-note">
        <strong>Access:</strong>{" "}
        {pool.note.replace(/^Guests only(?:\s*[,·]\s*)?/i, "")}
      </p>
      <dl className="guest-facts">
        <div className="guest-fact">
          <dt>Hours</dt><dd>{pool.time}</dd>
        </div>
        <div className="guest-fact">
          <dt>Cost</dt><dd>{pool.price}</dd>
        </div>
        <div className="guest-fact">
          <dt>Access</dt><dd>Hotel pool · guests only</dd>
        </div>
        <div className="guest-fact">
          <dt>Amenities</dt><dd>{pool.badge}</dd>
        </div>
      </dl>
      <p className="guest-verified">Unconfirmed · last verified Oct 09, 2026</p>
    </article>
  );
}
