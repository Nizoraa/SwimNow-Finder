import { trackEvent } from '../lib/analytics';
import { displayHour, formatRecparkDate } from '../lib/time';
import type { Pool } from '../types';

/** One ranked result. Rank 1 gets the featured style. */
export function PoolCard({
  pool,
  index,
  distanceMiles,
}: {
  pool: Pool;
  index: number;
  distanceMiles?: number;
}) {
  return (
    <article className={`pool-card ${index === 0 ? 'featured' : ''}`} data-testid={`card-pool-${pool.id}`}>
      <div className="card-topline">
        <span className="rank-number" aria-label={`Rank ${index + 1}`}>{index + 1}</span>
        <span className="confidence" data-testid={`status-pool-${pool.id}`}>{pool.status}</span>
      </div>
      <h2 className="pool-title">{pool.name}</h2>
      <span className="venue-tag">{pool.venue} · {pool.access}</span>
      <div className="card-details">
        <div>
          <span className="detail-label">When</span>
          <span className="detail-value">
            {pool.day}, {pool.date ? `${formatRecparkDate(pool.date)} · ` : ''}
            {displayHour(pool.start)} – {displayHour(pool.end)}
          </span>
        </div>
        <div>
          <span className="detail-label">Cost</span>
          <span className="detail-value">{pool.price}</span>
        </div>
        <div className="card-address">
          <span className="detail-label">Where</span>
          <span className="detail-value">
            {pool.address}{distanceMiles === undefined ? '' : ` · ${distanceMiles.toFixed(1)} mi`}
          </span>
        </div>
      </div>
      <div className="badge-row" aria-label="Pool features">
        {pool.badges.map((badge) => <span className="persona-badge" key={badge}>{badge}</span>)}
      </div>
      <div className="checked-date">Last verified {pool.verified}{pool.note ? ` · ${pool.note}` : ''}</div>
      {pool.venue === 'Rec & Park' && pool.sourceUrl && (
        <a
          className="recpark-source-link"
          href={pool.sourceUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent('official_schedule_link_clicked', {
            source: 'rec_park',
            destination: 'pool_schedule',
            pool_name: pool.name,
          })}
        >
          Official schedule
        </a>
      )}
    </article>
  );
}
