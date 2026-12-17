import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Circle, Waves, Clock3 } from 'lucide-react';
import { getRecparkStatus, type RecparkStatusSnapshot } from '@workspace/api-client-react';
import { GuestPoolCard } from './components/GuestPoolCard';
import { PoolCard } from './components/PoolCard';
import { hotelDayPassPools } from './data/hotelPools';
import { recparkMeta } from './data/recparkSchedule';
import type { RecparkDay } from './data/recparkScheduleParser';
import { ymcaSourceUrl } from './data/ymcaBranches';
import { ymcaScheduleMeta } from './data/ymcaSchedule';
import { neighborhoods, personas } from './data/searchOptions';
import { trackEvent } from './lib/analytics';
import { findGuestPools, rankPools } from './lib/ranking';
import { buildRecparkSessions } from './lib/recparkSessions';
import { decimalHour, displayHour, formatRecparkDate, nextDateForDay } from './lib/time';
import { mapYmcaSessions } from './lib/ymcaSessions';
import type { Persona } from './types';

/**
 * SwimNow page: the search form, ranked results and the guests-only list.
 * Data shaping lives in lib/, static data in data/, cards in components/.
 */
function App() {
  const [persona, setPersona] = useState<Persona>('Recreational swimmer');
  const [neighborhood, setNeighborhood] = useState('Union Square');
  const [day, setDay] = useState<RecparkDay>('Saturday');
  const [windowStartValue, setWindowStartValue] = useState('12:00');
  const [windowEndValue, setWindowEndValue] = useState('16:00');
  const [searchKey, setSearchKey] = useState(0);
  const [submitted, setSubmitted] = useState(true);
  const [emptyChecked, setEmptyChecked] = useState(false);
  const [recparkStatus, setRecparkStatus] = useState<RecparkStatusSnapshot | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadRecparkStatus = async () => {
      try {
        const status = await getRecparkStatus();
        if (!cancelled) setRecparkStatus(status);
      } catch {
        if (!cancelled) setRecparkStatus(null);
      }
    };

    void loadRecparkStatus();
    const interval = window.setInterval(() => {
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
  const selectedSearchDate = nextDateForDay(day);
  const liveYmcaPools = useMemo(() => mapYmcaSessions(selectedSearchDate), [selectedSearchDate]);
  const recparkSessions = useMemo(() => buildRecparkSessions(day, crossesMidnight, recparkStatus), [crossesMidnight, day, recparkStatus]);
  const searchPools = useMemo(
    () => [
      ...hotelDayPassPools,
      ...liveYmcaPools,
      ...recparkSessions,
    ],
    [liveYmcaPools, recparkSessions],
  );
  const matchResults = useMemo(
    () => rankPools(searchPools, {
      persona,
      neighborhood,
      day,
      crossesMidnight,
      windowStart,
      windowEnd,
      windowLength,
      validTimeRange,
    }),
    [crossesMidnight, day, neighborhood, persona, searchPools, validTimeRange, windowEnd, windowLength, windowStart],
  );
  const guestResults = useMemo(() => findGuestPools(neighborhood), [neighborhood]);
  const matches = matchResults.items;
  const guests = guestResults.items;
  const radiusDescription = matchResults.radiusMiles && matchResults.radiusMiles > 3
    ? ` · widened to ${matchResults.radiusMiles} mi`
    : neighborhood === 'All San Francisco'
      ? ''
      : ' · within 3 mi';
  const hasYmcaScheduleForDate =
    selectedSearchDate >= ymcaScheduleMeta.validFrom &&
    selectedSearchDate <= ymcaScheduleMeta.validTo;
  const ymcaScheduleMessage = hasYmcaScheduleForDate
    ? `YMCA times checked ${formatRecparkDate(ymcaScheduleMeta.checkedOn)} from the Y's public schedule`
    : "YMCA times for this date aren't in the app yet";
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
              href={ymcaSourceUrl}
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
                <GuestPoolCard
                  pool={pool}
                  showDistance={neighborhood !== 'All San Francisco'}
                  key={pool.id}
                />
              ))}
            </div>
          ) : (
            <div className="guest-card" data-testid="empty-guests-only">
              <p>No guests-only hotel pools listed for {neighborhood}.</p>
            </div>
          )}
        </section>

        <footer>
          <p className="disclaimer" data-testid="text-schedule-disclaimer"><Clock3 size={12} /> YMCA times are hand-checked dated snapshots; Rec &amp; Park cross-check daily at 6 AM PT.</p>
          <p className="source-note">Rec &amp; Park times come from the department&apos;s posted schedules. Hotel and other sample listings, access and prices can change. Confirm before you go.</p>
        </footer>
      </div>
    </main>
  );
}

export default App;
