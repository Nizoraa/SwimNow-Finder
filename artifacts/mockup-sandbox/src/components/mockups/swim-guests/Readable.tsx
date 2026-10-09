import { LockKeyhole } from "lucide-react";
import "./_group.css";

const guestPools = [
  {
    id: "four-seasons",
    name: "Four Seasons Hotel San Francisco",
    address: "757 Market St, indoor 75 yd pool",
    note: "Guests only, call to ask about day access.",
    time: "Guest hours vary",
    price: "Room guests only",
    badge: "Indoor · 75 yd pool",
  },
  {
    id: "palace",
    name: "Palace Hotel",
    address: "2 New Montgomery St, historic indoor pool",
    note: "Guests only, call to ask about day access.",
    time: "Guest hours vary",
    price: "Room guests only",
    badge: "Indoor · Historic pool",
  },
  {
    id: "st-regis",
    name: "The St. Regis San Francisco",
    address: "125 Third St, indoor pool",
    note: "Guests only, call to ask about day access.",
    time: "Guest hours vary",
    price: "Room guests only",
    badge: "Indoor pool",
  },
];

const accessNote = (note: string) =>
  note.replace(/^Guests only(?:\s*[,·]\s*)?/i, "");

export function Readable() {
  return (
    <main className="guest-demo guest-demo--readable">
      <section className="guest-demo-section" aria-label="Nearby guests-only pools">
        <div className="guests-header">
          <h2>Also nearby, guests only</h2>
          <span className="guest-count">{guestPools.length} pools</span>
        </div>
        <p className="guests-note">These pools need a room. Call to ask about day access.</p>
        <div className="guest-list">
          {guestPools.map((pool) => (
            <article className="guest-card" key={pool.id}>
              <div className="guest-card-head">
                <h3>{pool.name}</h3>
                <span className="guest-status">
                  <LockKeyhole size={13} aria-hidden="true" />
                  Guests only
                </span>
              </div>
              <p className="guest-address">{pool.address}</p>
              <p className="guest-access-note">
                <strong>Access:</strong> {accessNote(pool.note)}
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
          ))}
        </div>
      </section>
    </main>
  );
}
