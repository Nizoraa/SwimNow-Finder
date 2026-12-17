import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Circle, LockKeyhole, Waves, Clock3 } from 'lucide-react';
import { getRecparkStatus, getYmcaSchedule, type RecparkStatusSnapshot, type YmcaScheduleResponse } from '@workspace/api-client-react';
import { recparkMeta, recparkPools } from './data/recparkSchedule';
import { parsedRecparkSessions, type RecparkDay, type RecparkSessionType } from './data/recparkScheduleParser';
import { trackEvent } from './lib/analytics';

const ymcaSourceUrl = 'https://www.ymcasf.org/program/group-swim-lesson/#schedule';

type Persona = 'Recreational swimmer' | 'Parent' | 'Older swimmer';
type VenueType = 'Hotel day pass' | 'Rec & Park' | 'YMCA';
type Coordinate = { lat: number; lng: number };
type Pool = {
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

const pools: Pool[] = [
  {
    id: 'nikko',
    name: 'Hotel Nikko San Francisco',
    lat: 37.7864,
    lng: -122.4102,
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
    personas: ['Recreational swimmer', 'Parent'],
    note: 'Indoor pool · Day access listed',
  },
  {
    id: 'chinatown',
    name: 'Chinatown YMCA',
    lat: 37.7945,
    lng: -122.4069,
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
    personas: ['Recreational swimmer', 'Older swimmer'],
  },
  {
    id: 'richmond-ymca',
    name: 'Richmond District YMCA',
    lat: 37.7798,
    lng: -122.4784,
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
    personas: ['Parent'],
    note: 'A family-friendly window with lifeguard coverage',
  },
  {
    id: 'stonestown',
    name: 'Stonestown Family YMCA',
    lat: 37.7286,
    lng: -122.4767,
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
    personas: ['Older swimmer'],
    note: 'Low-impact aquatics class',
  },
  {
    id: 'nikko-weekday',
    name: 'Hotel Nikko San Francisco',
    lat: 37.7864,
    lng: -122.4102,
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
    personas: ['Recreational swimmer'],
  },
];

const guestPools = [
  { id: 'four-seasons', name: 'Four Seasons Hotel San Francisco', address: '757 Market St, indoor 75 yd pool', note: 'Guests only, call to ask about day access.', lat: 37.7866, lng: -122.4041, time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor · 75 yd pool' },
  { id: 'palace', name: 'Palace Hotel', address: '2 New Montgomery St, historic indoor pool', note: 'Guests only, call to ask about day access.', lat: 37.7880, lng: -122.4010, time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor · Historic pool' },
  { id: 'st-regis', name: 'The St. Regis San Francisco', address: '125 Third St, indoor pool', note: 'Guests only, call to ask about day access.', lat: 37.7853, lng: -122.4014, time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor pool' },
  { id: 'drisco', name: 'Hotel Drisco', address: '2901 Pacific Ave, guest access via YMCA', note: 'Guests only · YMCA access; call to confirm.', lat: 37.7927, lng: -122.4473, time: 'YMCA hours vary', price: 'Room guests only', badge: 'YMCA access' },
];

const ymcaBranchDetails: Record<string, Pick<Pool, 'lat' | 'lng' | 'address'>> = {
  'Chinatown YMCA': {
    lat: 37.7945,
    lng: -122.4069,
    address: '855 Sacramento St, San Francisco',
  },
  'Embarcadero YMCA': {
    lat: 37.7930,
    lng: -122.3930,
    address: '169 Steuart St, San Francisco',
  },
  'Stonestown Family YMCA': {
    lat: 37.7286,
    lng: -122.4767,
    address: '333 Eucalyptus Dr, San Francisco',
  },
};

const personas: Persona[] = ['Recreational swimmer', 'Parent', 'Older swimmer'];
const neighborhoods = [
  'All San Francisco',
  ...[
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
  'Noe Valley',
  'Glen Park',
  'Bernal Heights',
  'Excelsior',
  'Visitacion Valley',
  'Portola',
  'Crocker-Amazon',
  'Outer Mission',
  'Inner Sunset',
  'Outer Sunset',
  'Outer Richmond',
  'Sea Cliff',
  'Haight-Ashbury',
  'Cole Valley',
  'Lower Haight',
  'Hayes Valley',
  'Tenderloin',
  'Potrero Hill',
  'Dogpatch',
  'Mission Bay',
  'Bayview-Hunters Point',
  'Twin Peaks',
  'Diamond Heights',
  'Cow Hollow',
  'Telegraph Hill',
  'Lakeshore',
  'Oceanview',
  'Merced Manor',
  'Laurel Heights',
  'Lone Mountain',
  ].sort((a, b) => a.localeCompare(b)),
];

const cityCenter: Coordinate = { lat: 37.7749, lng: -122.4194 };
const neighborhoodCenters: Record<string, Coordinate> = {
  'All San Francisco': cityCenter,
  'Bayview': { lat: 37.7298, lng: -122.3920 },
  'Bayview-Hunters Point': { lat: 37.7298, lng: -122.3920 },
  'Bernal Heights': { lat: 37.7411, lng: -122.4155 },
  'Castro': { lat: 37.7609, lng: -122.4350 },
  'Chinatown': { lat: 37.7941, lng: -122.4078 },
  'Civic Center': { lat: 37.7796, lng: -122.4161 },
  'Cole Valley': { lat: 37.7651, lng: -122.4492 },
  'Cow Hollow': { lat: 37.7979, lng: -122.4370 },
  'Crocker-Amazon': { lat: 37.7099, lng: -122.4381 },
  'Diamond Heights': { lat: 37.7426, lng: -122.4420 },
  'Dogpatch': { lat: 37.7604, lng: -122.3877 },
  'Excelsior': { lat: 37.7232, lng: -122.4316 },
  'Financial District': { lat: 37.7936, lng: -122.3989 },
  'Glen Park': { lat: 37.7331, lng: -122.4335 },
  'Haight-Ashbury': { lat: 37.7694, lng: -122.4483 },
  'Hayes Valley': { lat: 37.7764, lng: -122.4241 },
  'Ingleside': { lat: 37.7249, lng: -122.4530 },
  'Inner Richmond': { lat: 37.7775, lng: -122.4640 },
  'Inner Sunset': { lat: 37.7627, lng: -122.4660 },
  'Japantown': { lat: 37.7853, lng: -122.4295 },
  'Lakeshore': { lat: 37.7241, lng: -122.4830 },
  'Laurel Heights': { lat: 37.7828, lng: -122.4510 },
  'Lone Mountain': { lat: 37.7788, lng: -122.4540 },
  'Lower Haight': { lat: 37.7725, lng: -122.4283 },
  'Marina': { lat: 37.8024, lng: -122.4360 },
  'Merced Manor': { lat: 37.7347, lng: -122.4780 },
  'Mission': { lat: 37.7599, lng: -122.4148 },
  'Mission Bay': { lat: 37.7703, lng: -122.3915 },
  'Nob Hill': { lat: 37.7933, lng: -122.4160 },
  'Noe Valley': { lat: 37.7502, lng: -122.4337 },
  'North Beach': { lat: 37.8006, lng: -122.4090 },
  'Oceanview': { lat: 37.7135, lng: -122.4570 },
  'Outer Mission': { lat: 37.7211, lng: -122.4420 },
  'Outer Richmond': { lat: 37.7770, lng: -122.4990 },
  'Outer Sunset': { lat: 37.7538, lng: -122.5040 },
  'Pacific Heights': { lat: 37.7925, lng: -122.4358 },
  'Parkside': { lat: 37.7395, lng: -122.4850 },
  'Portola': { lat: 37.7275, lng: -122.4078 },
  'Potrero Hill': { lat: 37.7598, lng: -122.3993 },
  'Presidio': { lat: 37.7989, lng: -122.4660 },
  'Richmond': { lat: 37.7788, lng: -122.4810 },
  'Russian Hill': { lat: 37.8005, lng: -122.4182 },
  'Sea Cliff': { lat: 37.7805, lng: -122.4900 },
  'SoMa': { lat: 37.7775, lng: -122.4055 },
  'Sunset': { lat: 37.7557, lng: -122.4940 },
  'Telegraph Hill': { lat: 37.8017, lng: -122.4059 },
  'Tenderloin': { lat: 37.7842, lng: -122.4141 },
  'Twin Peaks': { lat: 37.7544, lng: -122.4470 },
  'Union Square': { lat: 37.7879, lng: -122.4074 },
  'Visitacion Valley': { lat: 37.7137, lng: -122.4046 },
  'Western Addition': { lat: 37.7808, lng: -122.4304 },
  'West Portal': { lat: 37.7403, lng: -122.4655 },
};

function distanceInMiles(origin: Coordinate, destination: Coordinate) {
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

type NearbyItem<T> = { item: T; distanceMiles: number };
type ScoredPool = { pool: Pool; score: number; distanceMiles: number };

function selectNearby<T>(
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
const formatRecparkDate = (value: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
const weekdayNumbers: Record<RecparkDay, number> = {
  Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6,
};
function nextDateForDay(day: RecparkDay, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const date = new Date(Date.UTC(value('year'), value('month') - 1, value('day')));
  const daysAhead = (weekdayNumbers[day] - date.getUTCDay() + 7) % 7;
  date.setUTCDate(date.getUTCDate() + daysAhead);
  return date.toISOString().slice(0, 10);
}
const recparkBadges: Record<RecparkSessionType, string[]> = {
  lap: ['Lap swim'],
  youth_lap: ['Lap swim', 'Family swim'],
  family: ['Family swim', 'Lifeguard'],
  parent_tot: ['Family swim', 'Shallow area', 'Lifeguard'],
  senior: ['Senior-friendly'],
  exercise: ['Water exercise class', 'Senior-friendly'],
};
const recparkPersonas: Record<RecparkSessionType, Persona[]> = {
  lap: ['Recreational swimmer', 'Older swimmer'],
  youth_lap: ['Recreational swimmer', 'Parent'],
  family: ['Recreational swimmer', 'Parent'],
  parent_tot: ['Parent'],
  senior: ['Older swimmer'],
  exercise: ['Older swimmer'],
};
function buildRecparkSessions(day: RecparkDay, includeNextDay = false, snapshot: RecparkStatusSnapshot | null = null) {
  const selectedDate = nextDateForDay(day);
  const nextDay = (Object.entries(weekdayNumbers).find(([, value]) => value === (weekdayNumbers[day] + 1) % 7)?.[0] as RecparkDay);
  const nextDate = new Date(`${selectedDate}T12:00:00Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  const datesByDay = new Map<RecparkDay, string>([[day, selectedDate]]);
  if (includeNextDay) datesByDay.set(nextDay, nextDate.toISOString().slice(0, 10));
  const poolById = new Map<string, (typeof recparkPools)[number]>(recparkPools.map((pool) => [pool.id, pool]));
  return parsedRecparkSessions.flatMap((session): Pool[] => {
    const date = datesByDay.get(session.day);
    if (!date || recparkMeta.citywideClosures.some((entry) => entry.date === date)) return [];
    const location = poolById.get(session.poolId);
    if (!location) throw new Error(`Missing Rec & Park pool ${session.poolId}`);
    if (date < location.validFrom || session.closedDates.includes(date) || (session.onlyDates.length > 0 && !session.onlyDates.includes(date))) return [];
    let startMinutes = Number(session.start.slice(0, 2)) * 60 + Number(session.start.slice(3));
    let endMinutes = Number(session.end.slice(0, 2)) * 60 + Number(session.end.slice(3));
    const earlyClose = recparkMeta.citywideEarlyClose.find((entry) => entry.date === date)?.closeAt;
    if (earlyClose) {
      const closeMinutes = Number(earlyClose.slice(0, 2)) * 60 + Number(earlyClose.slice(3));
      if (startMinutes >= closeMinutes) return [];
      endMinutes = Math.min(endMinutes, closeMinutes);
    }
    if (endMinutes <= startMinutes) return [];
    const expired = date > location.validTo;
    const poolCheck = snapshot?.pools.find((item) => item.poolId === location.id);
    const checkAge = poolCheck?.lastSuccessAt ? Date.now() - new Date(poolCheck.lastSuccessAt).getTime() : Infinity;
    const hasRecentSuccess = checkAge <= 2 * 24 * 60 * 60 * 1000;
    const effectiveStatus = poolCheck?.status === 'check_failed' && hasRecentSuccess
      ? poolCheck.lastSuccessStatus
      : poolCheck?.status;
    const updatedSchedule = effectiveStatus === 'new_schedule_posted' || effectiveStatus === 'schedule_changed';
    let status: Pool['status'] = expired ? 'Unconfirmed' : 'Verified';
    let sourceUrl = location.sourceUrl;
    let note = expired
      ? `Holiday schedule ended ${formatRecparkDate(location.validTo, { month: 'short', day: 'numeric', year: 'numeric' })}; check the pool's current schedule`
      : ['Official Rec & Park schedule', session.exceptions].filter(Boolean).join(' · ');
    if (poolCheck?.status === 'check_failed' && !hasRecentSuccess) {
      status = 'Unconfirmed';
      note = "Couldn't reach Rec & Park to check this schedule";
    } else if (updatedSchedule) {
      const document = poolCheck?.newDocuments[0];
      const label = document?.label ?? 'updated PDF';
      status = 'Unconfirmed';
      note = `Rec & Park posted an updated schedule (${label}) — times here may be out of date`;
      sourceUrl = document?.url ?? location.sourceUrl;
    }
    const checkedDate = poolCheck?.status === 'check_failed' && hasRecentSuccess
      ? poolCheck.lastSuccessAt
      : poolCheck?.lastSuccessAt;
    if (effectiveStatus === 'current' && !expired) status = 'Verified';
    return [{
      id: `${session.poolId}-${session.day}-${session.start}-${session.lineIndex}`,
      name: location.name,
      address: location.address,
      lat: location.lat,
      lng: location.lng,
      venue: 'Rec & Park',
      access: `Public · ${session.label}`,
      day: session.day,
      date,
      start: startMinutes / 60,
      end: endMinutes / 60,
      price: '$8 adult · $2 youth',
      numericPrice: recparkMeta.fees.adult,
      badges: [...recparkBadges[session.type], 'Heated'],
      status,
      verified: checkedDate
        ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(checkedDate))
        : formatRecparkDate(recparkMeta.checkedAt, { month: 'short', day: 'numeric', year: 'numeric' }),
      personas: recparkPersonas[session.type],
      note,
      sourceUrl,
    }];
  });
}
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

function PoolCard({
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

function App() {
  const [persona, setPersona] = useState<Persona>('Recreational swimmer');
  const [neighborhood, setNeighborhood] = useState('Union Square');
  const [day, setDay] = useState<RecparkDay>('Saturday');
  const [windowStartValue, setWindowStartValue] = useState('12:00');
  const [windowEndValue, setWindowEndValue] = useState('16:00');
  const [searchKey, setSearchKey] = useState(0);
  const [submitted, setSubmitted] = useState(true);
  const [emptyChecked, setEmptyChecked] = useState(false);
  const [ymcaSchedule, setYmcaSchedule] = useState<YmcaScheduleResponse | null>(null);
  const [ymcaFetchFailed, setYmcaFetchFailed] = useState(false);
  const [recparkStatus, setRecparkStatus] = useState<RecparkStatusSnapshot | null>(null);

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
    const loadRecparkStatus = async () => {
      try {
        const status = await getRecparkStatus();
        if (!cancelled) setRecparkStatus(status);
      } catch {
        if (!cancelled) setRecparkStatus(null);
      }
    };

    void loadSchedule();
    void loadRecparkStatus();
    const interval = window.setInterval(() => {
      void loadSchedule();
      void loadRecparkStatus();
    }, 60_000);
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
  const recparkSessions = useMemo(() => buildRecparkSessions(day, crossesMidnight, recparkStatus), [crossesMidnight, day, recparkStatus]);
  const searchPools = useMemo(
    () => [
      ...(hasLiveYmcaData ? pools.filter((pool) => pool.venue !== 'YMCA') : pools),
      ...liveYmcaPools,
      ...recparkSessions,
    ],
    [hasLiveYmcaData, liveYmcaPools, recparkSessions],
  );
  const matchResults = useMemo(() => {
    if (!validTimeRange) {
      return { items: [] as ScoredPool[], radiusMiles: 3 };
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
      const personaFit = persona === 'Parent'
        ? pool.badges.filter((badge) => ['Shallow area', 'Lifeguard', 'Family swim'].includes(badge)).length
        : persona === 'Older swimmer'
          ? pool.badges.filter((badge) => ['Heated', 'Senior-friendly', 'Water exercise class'].includes(badge)).length
          : pool.badges.filter((badge) => ['Lap swim', 'Lap friendly'].includes(badge)).length;
      const priceFit = pool.numericPrice ? Math.max(0, 1 - pool.numericPrice / 50) : .35;
      const confidenceFit = pool.status === 'Verified' ? 1 : pool.status === 'Sample' ? .5 : 0;
      const distanceFit = Math.max(0, 2 - distanceMiles / 4);
      const score =
        timeFit * 5 +
        distanceFit +
        priceFit +
        personaFit * .35 +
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
      .slice(0, 8);
    return { items, radiusMiles: nearby.radiusMiles };
  }, [crossesMidnight, day, neighborhood, persona, searchPools, validTimeRange, windowEnd, windowLength, windowStart]);

  const guestResults = useMemo(() => {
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
  }, [neighborhood]);
  const matches = matchResults.items;
  const guests = guestResults.items;
  const radiusDescription = matchResults.radiusMiles && matchResults.radiusMiles > 3
    ? ` · widened to ${matchResults.radiusMiles} mi`
    : neighborhood === 'All San Francisco'
      ? ''
      : ' · within 3 mi';
  const ymcaScheduleMessage = ymcaFetchFailed
    ? 'Could not load the live YMCA schedule; sample YMCA listings remain visible.'
    : !ymcaSchedule
      ? 'Checking the official YMCA pool schedule…'
      : ymcaSchedule.status === 'refreshing'
        ? 'Refreshing the official YMCA pool schedule…'
        : ymcaSchedule.status === 'unavailable'
          ? 'No current YMCA schedule is available; sample listings remain visible.'
          : `${ymcaSchedule.status === 'stale' ? 'Last successful check' : 'YMCA schedule checked'} ${formatCheckedDate(ymcaSchedule.lastCheckedAt)}${ymcaSchedule.weekStart ? ` · week of ${formatWeekDate(ymcaSchedule.weekStart)}` : ''}.`;
  const newerScheduleCount = recparkStatus?.pools.filter((pool) => pool.status === 'new_schedule_posted' || pool.status === 'schedule_changed').length ?? 0;
  const lastRecparkCheck = recparkStatus?.lastCheckedAt
    ? `${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' }).format(new Date(recparkStatus.lastCheckedAt))} PT`
    : 'not available';
  const missionHasNewSchedule = recparkStatus?.pools.some((pool) => pool.poolId === 'mission' && pool.status === 'new_schedule_posted');
  const updateCountText = newerScheduleCount === 0
    ? 'No pools have a newer schedule.'
    : `${newerScheduleCount} pool${newerScheduleCount === 1 ? '' : 's'} ${newerScheduleCount === 1 ? 'needs' : 'need'} an update.`;
  const recparkStatusMessage = `Rec & Park schedules cross-checked daily with recpark.sf.gov · last check ${lastRecparkCheck}. ${updateCountText} Valid through Jan 2, 2027 (Garfield and Rossi through Dec 31). Mission Pool is closed until mid-May 2027.${missionHasNewSchedule ? ' Mission Pool has posted a new schedule — check the official page.' : ''}`;
  const handleSearch = () => {
    setSubmitted(true);
    setEmptyChecked(true);
    setSearchKey((value) => value + 1);
    trackEvent('swim_search_submitted', {
      persona,
      neighborhood,
      day,
      start_time: windowStartValue,
      end_time: windowEndValue,
      result_count: matches.length,
      outcome: !validTimeRange ? 'invalid_range' : matches.length > 0 ? 'results' : 'no_results',
    });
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
                <select aria-label="Day" data-testid="select-day" value={day} onChange={(event) => setChoice<RecparkDay>(setDay, event.target.value as RecparkDay)}>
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
              <p className="results-meta">{day}, {selectedTimeLabel} · near {neighborhood}{radiusDescription}</p>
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
            <a
              href={ymcaSchedule?.sourceUrl || ymcaSourceUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('official_schedule_link_clicked', {
                source: 'ymca',
                destination: 'schedule_page',
              })}
            >
              Official YMCA schedule
            </a>
          </p>
          <p className="ymca-schedule-status recpark-schedule-status" role="status" data-testid="text-recpark-schedule-status">
            {recparkStatusMessage}{' '}
            <a
              href={recparkMeta.sourceIndexUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('official_schedule_link_clicked', {
                source: 'rec_park',
                destination: 'schedule_index',
              })}
            >
              Official Rec &amp; Park pool schedules
            </a>
          </p>
          <div className="session-list" data-testid="list-ranked-swims">
            {matches.length > 0 ? matches.map(({ pool, distanceMiles }, index) => (
              <PoolCard
                pool={pool}
                index={index}
                distanceMiles={neighborhood === 'All San Francisco' ? undefined : distanceMiles}
                key={pool.id}
              />
            )) : (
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
          <p className="guests-note">
            These pools need a room. Call to ask about day access.
            {neighborhood === 'All San Francisco'
              ? ' Showing all listed locations.'
              : guestResults.radiusMiles && guestResults.radiusMiles > 3
                ? ` Search widened to ${guestResults.radiusMiles} mi.`
                : ' Showing options within 3 mi.'}
          </p>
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
                  <p className="guest-address">
                    {pool.address}
                    {neighborhood === 'All San Francisco' ? '' : ` · ${pool.distanceMiles.toFixed(1)} mi`}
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
              ))}
            </div>
          ) : (
            <div className="guest-card" data-testid="empty-guests-only">
              <p>No guests-only hotel pools listed for {neighborhood}.</p>
            </div>
          )}
        </section>

        <footer>
          <p className="disclaimer" data-testid="text-schedule-disclaimer"><Clock3 size={12} /> YMCA refresh Mon &amp; Thu at 6 AM PT; Rec &amp; Park cross-check daily at 6 AM PT.</p>
          <p className="source-note">Rec &amp; Park times come from the department&apos;s posted schedules. Hotel and other sample listings, access and prices can change. Confirm before you go.</p>
        </footer>
      </div>
    </main>
  );
}

export default App;
