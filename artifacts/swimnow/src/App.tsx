import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Circle, LockKeyhole, Waves, Clock3 } from 'lucide-react';
import { getYmcaSchedule, type YmcaScheduleResponse } from '@workspace/api-client-react';

const ymcaSourceUrl = 'https://www.ymcasf.org/program/group-swim-lesson/#schedule';

type Persona = 'Recreational swimmer' | 'Parent' | 'Older swimmer';
type VenueType = 'Hotel day pass' | 'Rec & Park' | 'YMCA';
type Pool = {
  id: string;
  name: string;
  neighborhood: string;
  nearbyTo: string[];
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
  distance: number;
  personas: Persona[];
  note?: string;
};

const pools: Pool[] = [
  {
    id: 'nikko',
    name: 'Hotel Nikko San Francisco',
    neighborhood: 'Union Square',
    nearbyTo: ['Union Square', 'Chinatown', 'Nob Hill', 'Financial District', 'SoMa'],
    venue: 'Hotel day pass',
    access: 'Day pass · ResortPass',
    day: 'Saturday',
    start: 12,
    end: 16,
    price: '$25 day pass',
    numericPrice: 25,
    address: '222 Mason St, near Union Square',
    badges: ['Heated', '15 m pool', 'Lap friendly'],
    status: 'Verified',
    verified: 'Oct 09, 2026',
    distance: 0.2,
    personas: ['Recreational swimmer', 'Parent'],
    note: 'Indoor pool · Day access listed',
  },
  {
    id: 'hamilton',
    name: 'Hamilton Pool',
    neighborhood: 'Civic Center',
    nearbyTo: ['Union Square', 'Richmond', 'Civic Center', 'Japantown', 'Western Addition', 'Pacific Heights', 'Nob Hill'],
    venue: 'Rec & Park',
    access: 'Public · Drop-in swim',
    day: 'Saturday',
    start: 12.5,
    end: 14,
    price: '$8 adult drop-in',
    numericPrice: 8,
    address: '1900 Geary Blvd, San Francisco',
    badges: ['Heated', 'Lap swim', 'Recreation swim'],
    status: 'Sample',
    verified: 'Oct 09, 2026',
    distance: 1.8,
    personas: ['Recreational swimmer', 'Parent'],
  },
  {
    id: 'chinatown',
    name: 'Chinatown YMCA',
    neighborhood: 'Chinatown',
    nearbyTo: ['Union Square', 'Chinatown', 'North Beach', 'Nob Hill', 'Financial District', 'Russian Hill'],
    venue: 'YMCA',
    access: 'Members · Lap swim',
    day: 'Saturday',
    start: 8,
    end: 15.5,
    price: 'Members’ lap swim; day visit call',
    numericPrice: 0,
    address: '855 Sacramento St, about 15 min walk',
    badges: ['25 yd', '5 lanes', 'Lap swim'],
    status: 'Sample',
    verified: 'Oct 09, 2026',
    distance: 0.7,
    personas: ['Recreational swimmer', 'Older swimmer'],
  },
  {
    id: 'richmond-ymca',
    name: 'Richmond District YMCA',
    neighborhood: 'Richmond',
    nearbyTo: ['Richmond', 'Inner Richmond', 'Presidio', 'Pacific Heights'],
    venue: 'YMCA',
    access: 'Family swim · Members',
    day: 'Saturday',
    start: 10,
    end: 13,
    price: 'Members; ask about family day use',
    numericPrice: 14,
    address: '360 18th Ave, San Francisco',
    badges: ['Shallow area', 'Lifeguard', 'Family swim'],
    status: 'Sample',
    verified: 'Oct 09, 2026',
    distance: 0.5,
    personas: ['Parent'],
    note: 'A family-friendly window with lifeguard coverage',
  },
  {
    id: 'rossi',
    name: 'Rossi Pool',
    neighborhood: 'Richmond',
    nearbyTo: ['Richmond', 'Inner Richmond', 'Presidio', 'Laurel Heights', 'Lone Mountain'],
    venue: 'Rec & Park',
    access: 'Public · Recreation swim',
    day: 'Saturday',
    start: 11,
    end: 13.5,
    price: '$8 adult · $2 child',
    numericPrice: 10,
    address: '600 Arguello Blvd, San Francisco',
    badges: ['Shallow area', 'Lifeguard', 'Family swim'],
    status: 'Sample',
    verified: 'Oct 09, 2026',
    distance: 1.2,
    personas: ['Parent'],
    note: 'Children’s recreation swim',
  },
  {
    id: 'stonestown',
    name: 'Stonestown Family YMCA',
    neighborhood: 'Sunset',
    nearbyTo: ['Sunset', 'Parkside', 'West Portal', 'Ingleside', 'Oceanview', 'Merced Manor'],
    venue: 'YMCA',
    access: 'Members · Senior aquatics',
    day: 'Wednesday',
    start: 8.5,
    end: 10.5,
    price: 'Members; call about guest access',
    numericPrice: 0,
    address: '333 Eucalyptus Dr, San Francisco',
    badges: ['Heated', 'Senior-friendly', 'Water exercise class'],
    status: 'Sample',
    verified: 'Oct 09, 2026',
    distance: 0.8,
    personas: ['Older swimmer'],
    note: 'Low-impact aquatics class',
  },
  {
    id: 'julius-kahn',
    name: 'Julius Kahn Pool',
    neighborhood: 'Richmond',
    nearbyTo: ['Richmond', 'Inner Richmond', 'Presidio', 'Laurel Heights', 'Lone Mountain'],
    venue: 'Rec & Park',
    access: 'Public · Lap swim',
    day: 'Wednesday',
    start: 8,
    end: 11,
    price: '$7 senior drop-in',
    numericPrice: 7,
    address: 'Berry St & Arguello Blvd, San Francisco',
    badges: ['Heated', 'Senior-friendly', 'Lap swim'],
    status: 'Sample',
    verified: 'Oct 09, 2026',
    distance: 2.1,
    personas: ['Older swimmer'],
  },
  {
    id: 'nikko-weekday',
    name: 'Hotel Nikko San Francisco',
    neighborhood: 'Union Square',
    nearbyTo: ['Union Square', 'Chinatown', 'Nob Hill', 'Financial District', 'SoMa'],
    venue: 'Hotel day pass',
    access: 'Day pass · ResortPass',
    day: 'Wednesday',
    start: 10,
    end: 16,
    price: '$25 day pass',
    numericPrice: 25,
    address: '222 Mason St, near Union Square',
    badges: ['Heated', '15 m pool', 'Lap friendly'],
    status: 'Verified',
    verified: 'Oct 09, 2026',
    distance: 0.2,
    personas: ['Recreational swimmer'],
  },
];

const guestPools = [
  { id: 'four-seasons', name: 'Four Seasons Hotel San Francisco', address: '757 Market St, indoor 75 yd pool', note: 'Guests only, call to ask about day access.', areas: ['Union Square', 'Chinatown', 'Financial District', 'SoMa'], time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor · 75 yd pool' },
  { id: 'palace', name: 'Palace Hotel', address: '2 New Montgomery St, historic indoor pool', note: 'Guests only, call to ask about day access.', areas: ['Union Square', 'Chinatown', 'Financial District', 'SoMa'], time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor · Historic pool' },
  { id: 'st-regis', name: 'The St. Regis San Francisco', address: '125 Third St, indoor pool', note: 'Guests only, call to ask about day access.', areas: ['Union Square', 'Financial District', 'SoMa'], time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor pool' },
  { id: 'drisco', name: 'Hotel Drisco', address: '2901 Pacific Ave, guest access via YMCA', note: 'Guests only · YMCA access; call to confirm.', areas: ['Pacific Heights', 'Presidio', 'Marina'], time: 'YMCA hours vary', price: 'Room guests only', badge: 'YMCA access' },
];

const ymcaBranchDetails: Record<string, Pick<Pool, 'neighborhood' | 'nearbyTo' | 'distance' | 'address'>> = {
  'Chinatown YMCA': {
    neighborhood: 'Chinatown',
    nearbyTo: ['Union Square', 'North Beach', 'Nob Hill', 'Financial District', 'Russian Hill', 'Civic Center'],
    distance: 0.7,
    address: '855 Sacramento St, San Francisco',
  },
  'Embarcadero YMCA': {
    neighborhood: 'Union Square',
    nearbyTo: ['Chinatown', 'Financial District', 'SoMa', 'North Beach', 'Union Square'],
    distance: 0.8,
    address: '169 Steuart St, San Francisco',
  },
  'Stonestown Family YMCA': {
    neighborhood: 'Sunset',
    nearbyTo: ['Sunset', 'Parkside', 'West Portal', 'Ingleside', 'Oceanview', 'Merced Manor'],
    distance: 2.4,
    address: '333 Eucalyptus Dr, San Francisco',
  },
};

const personas: Persona[] = ['Recreational swimmer', 'Parent', 'Older swimmer'];
const neighborhoods = [
  'All San Francisco',
  'Union Square',
  'Financial District',
  'Chinatown',
  'North Beach',
  'Nob Hill',
  'Russian Hill',
  'Pacific Heights',
  'Marina',
  'Civic Center',
  'Japantown',
  'Western Addition',
  'Richmond',
  'Inner Richmond',
  'Presidio',
  'Sunset',
  'Parkside',
  'West Portal',
  'Ingleside',
  'Mission',
  'SoMa',
  'Castro',
  'Bayview',
];
const displayHour = (hour: number) => {
  const normalized = hour % 24;
  const suffix = normalized >= 12 ? 'PM' : 'AM';
  const wholeHour = Math.floor(normalized);
  const shown = wholeHour % 12 || 12;
  const minutes = Math.round((normalized - wholeHour) * 60);
  return `${shown}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}${suffix}`;
};
const decimalHour = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours + minutes / 60;
};
const formatCheckedDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
    : '';
const formatWeekDate = (value: string | Date | null) =>
  value
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(value))
    : '';

function mapYmcaSessions(schedule: YmcaScheduleResponse | null): Pool[] {
  if (!schedule || !['live', 'stale'].includes(schedule.status)) return [];

  return schedule.sessions.flatMap((session) => {
    const branch = ymcaBranchDetails[session.branchName];
    if (!branch) return [];

    const activity = session.activityName;
    const lowerActivity = activity.toLowerCase();
    const isLap = lowerActivity.startsWith('lap swim');
    const isWaterWalking = lowerActivity.includes('water walking');
    const category = isLap ? 'Lap swim' : isWaterWalking ? 'Water walking' : 'Recreation swim';
    const personas: Persona[] = isWaterWalking
      ? ['Older swimmer']
      : isLap
        ? ['Recreational swimmer', 'Older swimmer']
        : ['Recreational swimmer', 'Parent', 'Older swimmer'];

    return [{
      id: session.id,
      name: session.branchName,
      ...branch,
      venue: 'YMCA',
      access: `Members · ${category}`,
      day: session.day,
      start: decimalHour(session.startTime),
      end: decimalHour(session.endTime),
      price: 'Members; call about guest access',
      numericPrice: 0,
      badges: [category, session.roomName].filter(Boolean),
      status: schedule.status === 'stale' ? 'Unconfirmed' : 'Verified',
      verified: formatCheckedDate(schedule.lastCheckedAt),
      personas,
      note: 'Official YMCA weekly schedule',
    }];
  });
}

function PoolCard({ pool, index }: { pool: Pool; index: number }) {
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
          <span className="detail-value">{pool.day}, {displayHour(pool.start)} – {displayHour(pool.end)}</span>
        </div>
        <div>
          <span className="detail-label">Cost</span>
          <span className="detail-value">{pool.price}</span>
        </div>
        <div className="card-address">
          <span className="detail-label">Where</span>
          <span className="detail-value">{pool.address}</span>
        </div>
      </div>
      <div className="badge-row" aria-label="Pool features">
        {pool.badges.map((badge) => <span className="persona-badge" key={badge}>{badge}</span>)}
      </div>
      <div className="checked-date">Last verified {pool.verified}{pool.note ? ` · ${pool.note}` : ''}</div>
    </article>
  );
}

function App() {
  const [persona, setPersona] = useState<Persona>('Recreational swimmer');
  const [neighborhood, setNeighborhood] = useState('Union Square');
  const [day, setDay] = useState('Saturday');
  const [windowStartValue, setWindowStartValue] = useState('12:00');
  const [windowEndValue, setWindowEndValue] = useState('16:00');
  const [searchKey, setSearchKey] = useState(0);
  const [submitted, setSubmitted] = useState(true);
  const [emptyChecked, setEmptyChecked] = useState(false);
  const [ymcaSchedule, setYmcaSchedule] = useState<YmcaScheduleResponse | null>(null);
  const [ymcaFetchFailed, setYmcaFetchFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadSchedule = async () => {
      try {
        const schedule = await getYmcaSchedule();
        if (!cancelled) {
          setYmcaSchedule(schedule);
          setYmcaFetchFailed(false);
        }
      } catch {
        if (!cancelled) setYmcaFetchFailed(true);
      }
    };

    void loadSchedule();
    const interval = window.setInterval(() => void loadSchedule(), 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const windowStart = decimalHour(windowStartValue);
  const rawWindowEnd = decimalHour(windowEndValue);
  const crossesMidnight = rawWindowEnd < windowStart;
  const windowEnd = rawWindowEnd + (crossesMidnight ? 24 : 0);
  const validTimeRange =
    Number.isFinite(windowStart) &&
    Number.isFinite(rawWindowEnd) &&
    rawWindowEnd !== windowStart;
  const windowLength = windowEnd - windowStart;
  const selectedTimeLabel = validTimeRange
    ? `${displayHour(windowStart)} – ${displayHour(rawWindowEnd)}${crossesMidnight ? ' next day' : ''}`
    : 'Choose a start and end time';
  const liveYmcaPools = useMemo(() => mapYmcaSessions(ymcaSchedule), [ymcaSchedule]);
  const hasLiveYmcaData = liveYmcaPools.length > 0;
  const searchPools = useMemo(
    () => hasLiveYmcaData
      ? [...pools.filter((pool) => pool.venue !== 'YMCA'), ...liveYmcaPools]
      : pools,
    [hasLiveYmcaData, liveYmcaPools],
  );
  const matches = useMemo(() => {
    if (!validTimeRange) return [];

    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const nextDay = dayNames[(dayNames.indexOf(day) + 1) % dayNames.length];
    return searchPools
      .filter((pool) => {
        const closeEnough = neighborhood === 'All San Francisco' || pool.neighborhood === neighborhood || pool.nearbyTo.includes(neighborhood);
        const dayOffset = pool.day === day ? 0 : crossesMidnight && pool.day === nextDay ? 24 : null;
        if (dayOffset === null) return false;
        const sessionStart = pool.start + dayOffset;
        const sessionEnd = pool.end + dayOffset;
        const overlap = sessionStart < windowEnd && sessionEnd > windowStart;
        return closeEnough && overlap && pool.personas.includes(persona);
      })
      .map((pool) => {
        const dayOffset = pool.day === day ? 0 : 24;
        const sessionStart = pool.start + dayOffset;
        const sessionEnd = pool.end + dayOffset;
        const overlapMinutes = Math.max(0, Math.min(sessionEnd, windowEnd) - Math.max(sessionStart, windowStart));
        const timeFit = overlapMinutes / windowLength;
        const personaFit = persona === 'Parent'
          ? pool.badges.filter((badge) => ['Shallow area', 'Lifeguard', 'Family swim'].includes(badge)).length
          : persona === 'Older swimmer'
            ? pool.badges.filter((badge) => ['Heated', 'Senior-friendly', 'Water exercise class'].includes(badge)).length
            : pool.badges.filter((badge) => ['Lap swim', 'Lap friendly'].includes(badge)).length;
        const priceFit = pool.numericPrice ? Math.max(0, 1 - pool.numericPrice / 50) : .35;
        const confidenceFit = pool.status === 'Verified' ? 1 : pool.status === 'Sample' ? .5 : 0;
        const score = timeFit * 5 + Math.max(0, 2 - pool.distance) + priceFit + personaFit * .35 + confidenceFit;
        return { pool, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map(({ pool }) => pool);
  }, [crossesMidnight, day, neighborhood, persona, searchPools, validTimeRange, windowEnd, windowLength, windowStart]);

  const guests = neighborhood === 'All San Francisco'
    ? guestPools
    : guestPools.filter((pool) => pool.areas.includes(neighborhood));
  const ymcaScheduleMessage = ymcaFetchFailed
    ? 'Could not load the live YMCA schedule; sample YMCA listings remain visible.'
    : !ymcaSchedule
      ? 'Checking the official YMCA pool schedule…'
      : ymcaSchedule.status === 'refreshing'
        ? 'Refreshing the official YMCA pool schedule…'
        : ymcaSchedule.status === 'unavailable'
          ? 'No current YMCA schedule is available; sample listings remain visible.'
          : `${ymcaSchedule.status === 'stale' ? 'Last successful check' : 'YMCA schedule checked'} ${formatCheckedDate(ymcaSchedule.lastCheckedAt)}${ymcaSchedule.weekStart ? ` · week of ${formatWeekDate(ymcaSchedule.weekStart)}` : ''}.`;
  const handleSearch = () => {
    setSubmitted(true);
    setEmptyChecked(true);
    setSearchKey((value) => value + 1);
  };
  const setChoice = <T extends string>(setter: (value: T) => void, value: T) => {
    setter(value);
    setSubmitted(false);
    setEmptyChecked(false);
  };
  const choosePersona = (nextPersona: Persona) => {
    setChoice<Persona>(setPersona, nextPersona);
    if (nextPersona === 'Parent' && neighborhood === 'Richmond') {
      setDay('Saturday');
      setWindowStartValue('10:00');
      setWindowEndValue('14:00');
    }
    if (nextPersona === 'Older swimmer' && neighborhood === 'Sunset') {
      setDay('Wednesday');
      setWindowStartValue('08:30');
      setWindowEndValue('10:30');
    }
  };
  const chooseNeighborhood = (nextNeighborhood: string) => {
    setChoice(setNeighborhood, nextNeighborhood);
    if (nextNeighborhood === 'Richmond' && persona === 'Parent') {
      setDay('Saturday');
      setWindowStartValue('10:00');
      setWindowEndValue('14:00');
    }
    if (nextNeighborhood === 'Sunset' && persona === 'Older swimmer') {
      setDay('Wednesday');
      setWindowStartValue('08:30');
      setWindowEndValue('10:30');
    }
  };

  return (
    <main className="swim-page">
      <div className="swim-content">
        <header>
          <div className="masthead">
            <span className="brand-mark" aria-hidden="true"><Circle size={15} strokeWidth={1.4} /></span>
            <span className="brand-name">SwimNow</span>
          </div>
          <p className="tagline">Find a swim in San Francisco that fits your day.</p>
        </header>

        <section className="finder-panel" aria-label="Find a swim">
          <span className="field-label">Who's swimming?</span>
          <div className="persona-row" role="group" aria-label="Choose swimmer">
            {personas.map((choice) => (
              <button
                key={choice}
                type="button"
                className="persona-option"
                aria-pressed={persona === choice}
                data-testid={`button-persona-${choice.toLowerCase().replaceAll(' ', '-')}`}
                onClick={() => choosePersona(choice)}
              >
                {choice}
              </button>
            ))}
          </div>
          <div className="select-grid">
            <label className="field-wrap neighborhood">
              <span className="field-label">Neighborhood</span>
              <span className="select-shell">
                <select aria-label="Neighborhood" data-testid="select-neighborhood" value={neighborhood} onChange={(event) => chooseNeighborhood(event.target.value)}>
                  {neighborhoods.map((area) => <option value={area} key={area}>{area}</option>)}
                </select>
              </span>
            </label>
            <label className="field-wrap">
              <span className="field-label">Day</span>
              <span className="select-shell">
                <select aria-label="Day" data-testid="select-day" value={day} onChange={(event) => setChoice(setDay, event.target.value)}>
                  {['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((value) => <option key={value}>{value}</option>)}
                </select>
              </span>
            </label>
            <label className="field-wrap">
              <span className="field-label">Time range</span>
              <div className="time-range-inputs">
                <input
                  type="time"
                  aria-label="Start time"
                  data-testid="input-time-start"
                  step={900}
                  value={windowStartValue}
                  onChange={(event) => setChoice(setWindowStartValue, event.target.value)}
                />
                <span aria-hidden="true">to</span>
                <input
                  type="time"
                  aria-label="End time"
                  data-testid="input-time-end"
                  step={900}
                  value={windowEndValue}
                  onChange={(event) => setChoice(setWindowEndValue, event.target.value)}
                />
              </div>
            </label>
          </div>
          <button className="search-button" type="button" data-testid="button-find-swims" onClick={handleSearch}>
            Find swims <ArrowRight size={13} strokeWidth={2.2} />
          </button>
        </section>

        <section key={searchKey} className={submitted ? 'results-flash' : ''} aria-live="polite">
          <div className="results-heading">
            <div>
              <h1 data-testid="heading-results">Top {matches.length} swims</h1>
              <p className="results-meta">{day}, {selectedTimeLabel} · near {neighborhood}</p>
            </div>
            <span className="match-count" data-testid="text-match-count">{matches.length} {matches.length === 1 ? 'match' : 'matches'}</span>
          </div>
          <div className="legend" aria-label="Pool types">
            <span className="legend-item"><i className="legend-dot" /> Hotel day pass</span>
            <span className="legend-item"><i className="legend-dot rec" /> Rec &amp; Park</span>
            <span className="legend-item"><i className="legend-dot ymca" /> YMCA</span>
          </div>
          <p className="ymca-schedule-status" role="status" data-testid="text-ymca-schedule-status">
            {ymcaScheduleMessage}{' '}
            <a href={ymcaSchedule?.sourceUrl || ymcaSourceUrl} target="_blank" rel="noreferrer">
              Official YMCA schedule
            </a>
          </p>
          <div className="session-list" data-testid="list-ranked-swims">
            {matches.length > 0 ? matches.map((pool, index) => <PoolCard pool={pool} index={index} key={pool.id} />) : (
              <div className="empty-state" data-testid="empty-no-swims">
                <span className="empty-icon"><Waves size={17} strokeWidth={1.7} /></span>
                <h2>{validTimeRange ? 'No swims in that window' : 'Choose a time range'}</h2>
                <p>{!validTimeRange ? 'Select different start and end times.' : emptyChecked ? 'No listed sessions overlap this time. Try another day, nearby neighborhood, or wider time range.' : 'Try another day, nearby neighborhood, or wider time range to see more options.'}</p>
              </div>
            )}
          </div>
        </section>

        <section className="guests-section" aria-label="Nearby guests-only pools">
          <div className="guests-header">
            <h2>Also nearby, guests only</h2>
            <span className="guest-count" data-testid="text-guests-count">{guests.length} pools</span>
          </div>
          <p className="guests-note">These pools need a room. Call to ask about day access.</p>
          {guests.length ? (
            <div className="guest-list" data-testid="list-guests-only">
              {guests.map((pool) => (
                <article className="guest-card" key={pool.id} data-testid={`card-guests-${pool.id}`}>
                  <div className="guest-card-topline">
                    <h3>{pool.name}</h3>
                    <span className="guest-status">
                      <LockKeyhole size={13} aria-hidden="true" />
                      Guests only
                    </span>
                  </div>
                  <p className="guest-address">{pool.address}</p>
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
              ))}
            </div>
          ) : (
            <div className="guest-card" data-testid="empty-guests-only">
              <p>No guests-only hotel pools listed for {neighborhood}.</p>
            </div>
          )}
        </section>

        <footer>
          <p className="disclaimer" data-testid="text-schedule-disclaimer"><Clock3 size={12} /> YMCA refresh is scheduled Mon &amp; Thu at 6 AM PT; call the branch to confirm day access.</p>
          <p className="source-note">Other sample listings and all access or price details can change. Confirm before you go.</p>
        </footer>
      </div>
    </main>
  );
}

export default App;
