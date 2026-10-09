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

export function Current() {
  return (
    <main className="guest-demo guest-demo--current">
      <section className="guest-demo-section" aria-label="Nearby guests-only pools">
        <div className="guests-header">
          <h2>Also nearby, guests only</h2>
          <span className="guest-count">{guestPools.length} pools</span>
        </div>
        <p className="guests-note">These pools need a room. Call to ask about day access.</p>
        <div className="guest-list">
          {guestPools.map((pool) => (
            <article className="guest-card" key={pool.id}>
              <h3>{pool.name}</h3>
              <p>{pool.address}</p>
              <div className="guest-details">
                <span><b>When</b>{pool.time}</span>
                <span><b>Cost</b>{pool.price}</span>
                <span><b>Access</b>Hotel pool · guests only</span>
                <span><b>Features</b>{pool.badge}</span>
              </div>
              <div className="guest-meta">
                <span>
                  {pool.note}
                  <i>Unconfirmed · last verified Oct 09, 2026</i>
                </span>
                <span className="guest-lock"><LockKeyhole size={9} /> Guests only</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
