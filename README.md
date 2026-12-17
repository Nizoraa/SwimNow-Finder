# SwimNow Finder

**Find a public pool swim time in San Francisco that fits your day.**
Pick who's swimming, your neighborhood, a day and a time window, and SwimNow ranks the open swim, lap and family sessions nearby, and tells you how much to trust each listing.

Live app: https://swim-now-finder--nizoraa.replit.app

Built by Ragini Bhuyan, product manager, as a portfolio project in AI-assisted product development.

---

## Contents

1. [The problem](#the-problem)
2. [Who it's for](#who-its-for)
3. [Product decisions](#product-decisions)
4. [How the ranking works](#how-the-ranking-works)
5. [Architecture](#architecture)
6. [Data sources and freshness](#data-sources-and-freshness)
7. [Key trade-offs](#key-trade-offs)
8. [How AI was used](#how-ai-was-used)
9. [Repository map](#repository-map)
10. [Running it locally](#running-it-locally)
11. [What I'd do next](#what-id-do-next)

---

## The problem

San Francisco has nine public Rec & Park pools, several YMCA branches and a handful of hotel pools. Each publishes its swim times in a different place and format: Rec & Park posts a PDF per pool per season, the YMCA runs a booking widget, and hotels list day passes on third-party sites. Schedules change with holidays, maintenance closures and seasons.

So the question a swimmer actually has, *"where can I swim near me on Saturday afternoon?"*, takes opening five or six tabs and reading tables. SwimNow answers it in one search, and is explicit about which answers are verified and which need a phone call.

## Who it's for

The app is built around three swimmer profiles, because "a good swim" means different things to each:

| Profile | What they care about | Signals the app looks for |
|---|---|---|
| **Recreational swimmer** | Lap lanes at a time that fits a work day | Lap swim, lap-friendly pools |
| **Parent** | Safe, shallow, supervised water for kids | Family swim, parent-and-tot, shallow area, lifeguard |
| **Older swimmer** | Warm water and gentle sessions | Senior/therapy swim, water exercise, heated pools |

## Product decisions

**1. Profile first, not filters first.** The first question is "Who's swimming?". Choosing a profile does two things: it hides sessions that don't fit (a parent never sees an adults-only lap block), and it boosts sessions with the features that profile values. One tap replaces a panel of checkboxes.

**2. Answer with a short ranked list, not a map of everything.** Results are capped at the top 8 sessions, ranked by a transparent fit score (below). The aim is a decision, not a directory.

**3. Trust is a first-class feature.** Every card shows a status label (**Verified**, **Sample** or **Unconfirmed**), the date it was last checked, and the page links to each official schedule. The status also feeds the ranking, so an unconfirmed listing never outranks an equally good verified one. Pool schedules are the kind of data where a confident wrong answer sends a family across town to a closed pool, so the product says what it doesn't know.

**4. Never leave the user with an empty screen.** If nothing is within 3 miles of the chosen neighborhood, the search widens to 5, then 8 miles, then to the nearest option, and says that it widened.

**5. Show guests-only pools, but separately.** Hotel pools that need a room booking are still useful to know about, so they appear in their own "Also nearby, guests only" section with access limits stated up front. They never mix with sessions anyone can walk into.

**6. Handle real-world time.** Time windows can cross midnight, holiday early closures trim sessions, citywide closure days remove them, and each Rec & Park schedule carries the dates it is valid for. Sessions past those dates are shown as Unconfirmed instead of silently disappearing.

## How the ranking works

For each session that matches the chosen day, profile and time window, the app computes a fit score:

```
score = 5 × time fit          share of your time window the session covers (0–1)
      + distance fit           2 at your neighborhood, falling to 0 at 8 miles
      + price fit              cheaper scores higher; free/members-only gets a neutral 0.35
      + 0.35 × profile fit     count of features your profile values
      + confidence fit         Verified 1 · Sample 0.5 · Unconfirmed 0
```

Time fit carries the most weight on purpose: a pool that is close but only open for the last 15 minutes of your window is a worse answer than one a little farther away that covers all of it. Distance is measured with the haversine formula from the center of the chosen neighborhood (52 neighborhoods, each with a lat/lng).

The weights are hand-tuned product judgments, not learned. They live in one small module, [`lib/ranking.ts`](artifacts/swimnow/src/lib/ranking.ts), so they are easy to read, test and change (see [What I'd do next](#what-id-do-next)).

## Architecture

```mermaid
flowchart LR
    subgraph Sources["Official sources"]
        YMCA["YMCA SF<br/>public pool schedule page"]
        RP["SF Rec & Park<br/>facility pages + schedule PDFs"]
    end

    subgraph API["api-server (Express 5, Node 24)"]
        RJ["Rec & Park cross-check<br/>daily 6 AM PT"]
        R2["GET /api/recpark-status"]
    end

    DB[("PostgreSQL<br/>Drizzle ORM")]

    subgraph Web["swimnow web app (React + Vite)"]
        DATA["Rec & Park + YMCA schedule data<br/>(dated snapshots, valid-from/to)"]
        RANK["Filter + rank<br/>top 8"]
        UI["Ranked cards with<br/>status and source links"]
    end

    SPEC["OpenAPI spec"] -->|Orval codegen| CLIENT["Typed React client<br/>+ Zod schemas"]

    AGENT["Weekly AI agent run<br/>Sundays, owner approves"]
    YMCA --> AGENT -->|updates data file| DATA
    RP --> RJ --> DB
    DB --> R2 --> CLIENT --> RANK
    DATA --> RANK --> UI
```

**Monorepo (pnpm workspaces, TypeScript throughout).**

- `artifacts/swimnow` is the web app: React, Vite, Tailwind. All search, filtering and ranking runs in the browser, so results update instantly as the user changes inputs and the server stays simple.
- `artifacts/api-server` is an Express 5 API that runs the daily Rec & Park schedule check, stores every result in Postgres and serves the latest status. (An earlier automated YMCA job is still in the code but no longer starts; see Data sources.)
- `lib/api-spec` holds the OpenAPI contract. Orval generates the typed React client (`lib/api-client-react`) and Zod schemas (`lib/api-zod`) from it, and the server validates its schedule responses against those schemas before sending them. Front end and back end can't drift apart silently.
- `lib/db` holds the Drizzle schema: `recpark_schedule_checks`, plus the two tables the earlier YMCA job used.
- Product analytics: the web app sends two events to Umami, a search with its outcome (results, no results or invalid time range) and clicks on official schedule links, so I can see where searches come up empty and how often people go to the source to confirm.

**Why a scheduled check and a database, not a live fetch per search?** Official sites are slow and sometimes down. Checking on a schedule and serving from Postgres keeps searches fast, lets the app keep its last good status when a source fails, and leaves an audit trail of every check.

## Data sources and freshness

Each source gets a different strategy, chosen for how that source publishes data.

| Source | How it gets in | How freshness is kept | What the user sees when it's off |
|---|---|---|---|
| **YMCA** (Chinatown, Embarcadero, Stonestown) | A dated weekly snapshot of lap and recreation swim times in `artifacts/swimnow/src/data/ymcaSchedule.ts`, with valid-from and valid-to dates and the day it was checked | Every Sunday a scheduled AI agent run reads the Y's public pool schedule, writes the coming week into that file through Replit, and asks me before anything is published | Dates outside the snapshot show no YMCA times, and the page says so, instead of showing old ones |
| **SF Rec & Park** (8 open pools; Mission noted as closed for the season) | Each pool's schedule is published as a scanned-style PDF table, which text extraction can't read reliably. Schedules were transcribed into a versioned data file, one session per line, with each schedule's valid-from and valid-to dates | A daily job reads every facility page, lists the schedule documents linked there, and fingerprints the in-use PDFs with SHA-256. A new document, a missing one, or a changed fingerprint flags that pool | Flagged pools show as Unconfirmed with a link to the new PDF; after two days of failed checks a pool shows as Unconfirmed; expired schedules show as Unconfirmed |
| **Hotel pools** | Hand-curated listings, last checked Oct 9, 2026 | None yet | Each card shows its check date; guests-only pools are marked Unconfirmed, with a "confirm before you go" note |

**Detect, don't guess.** For Rec & Park the app deliberately doesn't try to re-parse a new PDF automatically. A misread table would publish wrong times with a Verified label. Instead it detects that something changed, downgrades the affected pool's status, and points the swimmer to the official document until the data is updated.

**Why the YMCA moved from an automated feed to a weekly snapshot.** The first version pulled the YMCA's schedule automatically twice a week. In December 2026 the schedule service began refusing requests from outside apps, and the app kept serving an old week's times marked Unconfirmed. Rather than work around the block, I switched to a weekly snapshot from the Y's public page, refreshed by an agent with a human approval step, and made the app show nothing for dates it has no times for. Fewer listings, but none that are out of date.

## Key trade-offs

- **Client-side ranking.** Fast and simple for a city-sized dataset (a few hundred sessions). It would move server-side if the data grew to many cities or needed personalization.
- **Transcribed Rec & Park data with change detection** instead of full automation. Accuracy over automation for a source that publishes images, at the cost of a manual update when a pool posts a new season. The monitor makes that cost visible instead of letting stale data pass as current.
- **Weekly human-approved YMCA snapshot** over a live feed. One approval a week buys accurate times from a source that no longer allows automated access.
- **In-process scheduler** (a one-minute timer that runs the check at 6 AM PT) rather than an external cron service. Enough for one instance; a duplicate-run guard is in place, but a multi-instance deployment would need a proper job queue.
- **Hand-curated hotel listings kept in the product.** They make the prototype useful across more of the city today, and the check dates keep them honest. They're the first thing to replace with regularly checked data.
- **Hand-tuned weights** over a learned model. There's no usage data yet to learn from, and explicit weights are explainable to users and reviewers.

## How AI was used

SwimNow was built end to end with AI agents, with me as the product manager directing them. I set the product direction (the problem, who it's for, what a good answer looks like and how much to trust each source); the agents wrote and changed the code; nothing went live without my go-ahead.

**Agents in the build**

- **Replit Agent** scaffolded the monorepo and implemented features from plain-language product specs: the profile-based ranking, the neighborhood distance search, the Rec & Park cross-check, the YMCA snapshot and the analytics events.
- **Claude** worked as an orchestrator and reviewer on top of that: researching the official sources, writing precise change requests for the Replit Agent, reading the resulting code to check date logic, closures and persona mapping, verifying the live app after each publish, and diagnosing why the YMCA times went stale.

**AI for data extraction, with a human-style safety net.** The Rec & Park schedules are image-like PDF tables. Claude read each one visually and transcribed roughly 250 public sessions across eight pools into a structured format (pool, day, start, end, session type, label, closure dates, exceptions). Because extraction from images can be wrong, the pipeline pairs it with deterministic checks: a parser that rejects any malformed line at build time, per-schedule validity dates, and the daily fingerprint monitor that flags any change at the source.

**AI in operations.** Keeping YMCA times current is a recurring agent task: every Sunday a scheduled Claude run reads the Y's public schedule, has the Replit Agent update the data file, and posts the week's times to me for approval before publishing. The agent does the reading and editing; a person decides what goes live.

**What this project shows about working with AI**

- Specs that are precise enough for an agent to build from, and acceptance checks that catch when it doesn't.
- Keeping AI where it's strong (reading messy documents, writing code fast) and putting deterministic guardrails where errors are costly (validated schemas, change detection, status labels).
- Product judgment the agents can't supply: who the users are, what "good" means for each, and when the honest answer is "unconfirmed".

The current app doesn't call a language model at runtime; every answer comes from structured data and a transparent score. Natural-language search is on the roadmap below.

## Repository map

```
artifacts/
  swimnow/                  Web app (React + Vite)
    src/App.tsx             Page: search form, state, results layout
    src/types.ts            The shared Pool shape every source is normalized into
    src/lib/ranking.ts      Fit score and top-8 selection (the product logic in one place)
    src/lib/geo.ts          Distance and the 3 / 5 / 8 mile widening search
    src/lib/recparkSessions.ts  Rec & Park sessions for a day, with freshness rules applied
    src/lib/ymcaSessions.ts     YMCA sessions from the weekly snapshot
    src/lib/time.ts         Pacific-time date and hour helpers
    src/lib/analytics.ts    Usage events sent to Umami
    src/components/         Result card and guests-only hotel card
    src/data/               Schedule data (Rec & Park, YMCA snapshot), neighborhoods, hotel listings
  api-server/               Express API and scheduled jobs
    src/lib/ymcaSchedule.ts     Earlier YMCA feed job (no longer started)
    src/lib/recparkSchedule.ts  Rec & Park change detection
    src/routes/             /api/healthz, /api/recpark-status, and the earlier /api/ymca/schedule
  swimnow-finder-overview/  Slide overview of the product
lib/
  api-spec/                 OpenAPI contract (source of truth for the API)
  api-client-react/         Generated typed client
  api-zod/                  Generated Zod schemas
  db/                       Drizzle schema
```

## Running it locally

Requires Node 24, pnpm and a Postgres database.

```bash
pnpm install
export DATABASE_URL=postgres://...      # your local Postgres
pnpm --filter @workspace/db run push    # create the tables
PORT=5000 pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/swimnow run dev
pnpm run typecheck                      # typecheck every package
pnpm --filter @workspace/api-spec run codegen   # after changing openapi.yaml
```

## What I'd do next

1. **Natural-language search.** "Somewhere warm for my mom on Wednesday morning near the Sunset" parsed by a language model into the same profile, neighborhood, day and time inputs, so the ranking stays deterministic and explainable.
2. **AI-assisted schedule updates.** When the monitor flags a new Rec & Park PDF, have a vision model draft the transcription as a pull request for review, instead of a fully manual update.
3. **Tests and evaluation for the ranking.** Golden searches per profile, so a weight change shows exactly which results moved.
4. **More of the city's water.** Beaches and open-water swims, swim shops, and swimmer reviews.
5. **Map view and "near me".** Use the device's location instead of a neighborhood center.
6. **Replace the hand-curated hotel listings** with regularly checked day-pass data.

---

*Pool times change. SwimNow links to every official schedule; confirm before you go.*
