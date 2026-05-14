# Adani Airports Voicebot Analytics Dashboard

A production-ready, client-side analytics dashboard for monitoring Adani Airports voicebot performance across all airport locations. Built with React 19, TanStack Router, Recharts, and Tailwind CSS.

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Project Structure](#project-structure)
4. [Technology Stack](#technology-stack)
5. [Design System](#design-system)
6. [Data Flow](#data-flow)
7. [Pages & Features](#pages--features)
8. [Core Library](#core-library)
9. [Components](#components)
10. [CSV Exports](#csv-exports)
11. [API Integration](#api-integration)
12. [Variable Mappings](#variable-mappings)
13. [Metrics & KPI Definitions](#metrics--kpi-definitions)
14. [Getting Started](#getting-started)
15. [Environment](#environment)
16. [Deployment](#deployment)

---

## Overview

The Adani Airports Voicebot Analytics Dashboard provides real-time insights into the performance of the Adani Airport contact center voicebot ("Avio"). It visualises call volume, bot containment, agent handovers, compliance metrics, and operational efficiency across all airports.

**Key capabilities:**
- 90-day historical data window with client-side date filtering
- Multi-airport, multi-language session analytics
- Bot containment vs agent handover analysis
- Call recording compliance tracking
- Operational efficiency with avg duration breakdowns
- Two-tier CSV export (standard and detailed with transcript)
- Auto-refresh every 30 minutes with manual refresh option

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (SPA)                        │
│                                                          │
│  ┌──────────────┐    ┌──────────────────────────────┐   │
│  │  TanStack    │    │      DashboardContext         │   │
│  │  Router      │───▶│  (Global State + Filters)     │   │
│  │  (5 routes)  │    │                              │   │
│  └──────────────┘    │  allSessions (90-day cache)  │   │
│                      │  filteredSessions (UI range) │   │
│  ┌──────────────┐    │  range, preset, loading...   │   │
│  │  Page        │◀───┤                              │   │
│  │  Components  │    └──────────────┬───────────────┘   │
│  │  (Recharts)  │                   │                    │
│  └──────────────┘                   ▼                    │
│                      ┌──────────────────────────────┐   │
│                      │      adaniClient.ts           │   │
│                      │  (Fetch → Transform → Cache) │   │
│                      └──────────────┬───────────────┘   │
└─────────────────────────────────────┼───────────────────┘
                                      │ HTTPS (Bearer Token)
                                      ▼
                    ┌─────────────────────────────────┐
                    │   Adani API                     │
                    │   aicc.adani.com/api/voicebot/  │
                    │   sessions/                     │
                    │   (Paginated, up to 500 pages)  │
                    └─────────────────────────────────┘
```

### Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| **Client-side filtering** | Date range changes don't re-fetch; filters the 90-day cache in-memory for instant UI updates |
| **Module-level cache** | `_cache` singleton in `adaniClient.ts` persists across React re-renders without Redux/Zustand |
| **Predicate functions** | Session classification (`isEscalated`, `isContained`, etc.) are pure functions — easy to test and compose |
| **React.useMemo everywhere** | All KPI aggregations are memoized to prevent recalculation on unrelated re-renders |
| **API shape detection** | Handles 5 different API response shapes robustly — no breaking change if API structure shifts |
| **No backend** | The browser calls the Adani API directly; no proxy server needed |

---

## Project Structure

```
adani-voice-insights/
├── src/
│   ├── components/
│   │   ├── common/                 # Reusable UI blocks
│   │   │   ├── KpiCard.tsx         # Metric display card (icon, value, hint, trend)
│   │   │   ├── ChartCard.tsx       # Chart section wrapper
│   │   │   ├── DataTable.tsx       # Generic paginated table with CSV export
│   │   │   ├── EmptyState.tsx      # No-data placeholder
│   │   │   ├── BrandTooltip.tsx    # Styled Recharts tooltip
│   │   │   └── Skeletons.tsx       # Loading placeholder layouts
│   │   ├── layout/                 # App shell
│   │   │   ├── Header.tsx          # Sticky top bar (page title + last updated)
│   │   │   ├── Sidebar.tsx         # Collapsible left navigation
│   │   │   ├── Toolbar.tsx         # Date range picker + download + refresh
│   │   │   └── Notifications.tsx   # Toast + error banner
│   │   └── ui/                     # shadcn/ui primitives (50+ Radix UI components)
│   ├── context/
│   │   └── DashboardContext.tsx    # Global state: sessions, filters, refresh
│   ├── hooks/
│   │   └── use-mobile.tsx          # Responsive breakpoint hook
│   ├── lib/
│   │   ├── config.ts               # API config, airport code maps
│   │   ├── types.ts                # Session, SessionVariables, SessionMessage interfaces
│   │   ├── metrics.ts              # All KPI computation and aggregation functions
│   │   ├── adaniClient.ts          # API fetching, session transformation, caching
│   │   ├── exportCsvFull.ts        # CSV export (standard + detailed with transcript)
│   │   ├── exportCsv.ts            # Generic CSV export utility
│   │   └── utils.ts                # cn() utility (clsx + tailwind-merge)
│   ├── routes/
│   │   ├── __root.tsx              # Root layout: auth guard, sidebar, header, toolbar
│   │   ├── index.tsx               # /          Executive Overview
│   │   ├── traffic.tsx             # /traffic   Traffic & Channel Analytics
│   │   ├── containment.tsx         # /containment  Bot Containment & Agent Handover
│   │   ├── operational.tsx         # /operational  Operational Efficiency
│   │   └── compliance.tsx          # /compliance   Compliance & Risk
│   ├── main.tsx                    # React 19 entry point
│   ├── router.tsx                  # TanStack Router setup
│   ├── routeTree.gen.ts            # Auto-generated route tree
│   └── styles.css                  # Tailwind + Adani brand design tokens
├── index.html
├── vite.config.ts
├── tsconfig.json
├── components.json                 # shadcn/ui config
├── wrangler.jsonc                  # Cloudflare Workers deployment config
└── Dockerfile
```

---

## Technology Stack

| Category | Library | Version |
|----------|---------|---------|
| UI Framework | React | 19.2.0 |
| Router | TanStack React Router | 1.168.23 |
| Server Framework | TanStack React Start | 1.167.42 |
| State Management | React Context + useMemo | — |
| Data Fetching | Custom (adaniClient.ts) | — |
| Charts | Recharts | 2.15.4 |
| Styling | Tailwind CSS | 4.2.1 |
| Component Library | shadcn/ui + Radix UI | — |
| Icons | Lucide React | 0.575.0 |
| Date Utilities | date-fns | 4.1.0 |
| Form Handling | React Hook Form + Zod | 7.71.2 / 3.24.2 |
| Notifications | Sonner | 2.0.7 |
| Build Tool | Vite | 7.3.1 |
| Language | TypeScript | 5.8.3 |
| Runtime | Bun / Node.js | — |

---

## Design System

All brand colors are defined as CSS custom properties in `src/styles.css` using the oklch color space.

### Color Tokens

| Token | Hex Equivalent | Usage |
|-------|----------------|-------|
| `--adani-blue` | `#003087` | Primary brand, buttons, active nav |
| `--adani-blue-dark` | `#001F5C` | Sidebar background |
| `--adani-blue-mid` | `#0050C8` | Links, chart lines, hover states |
| `--adani-gold` | `#C8972A` | Accent, KPI highlights, peak markers |
| `--adani-gold-light` | `#F0C84A` | Hover accent |
| `--adani-off-white` | `#F5F7FA` | Page background |
| `--adani-gray-light` | `#E8ECF2` | Borders, chart grid lines |
| `--adani-gray-mid` | `#8A96A8` | Secondary text, axis labels |
| `--adani-gray-dark` | `#2D3748` | Body text |
| `--adani-success` | `#1A7F4B` | Containment, positive outcomes |
| `--adani-danger` | `#C0392B` | Escalation, errors, warnings |
| `--adani-warning` | `#D68910` | Cautions, reference lines |

### Typography

| Role | Font | Usage |
|------|------|-------|
| Display | Montserrat | Page titles, KPI values, chart headings |
| Body | DM Sans | All body text, labels, descriptions |
| Mono | JetBrains Mono | Numbers, timestamps, code values |

### KpiCard Tone Colors

| Tone | Color | Used For |
|------|-------|---------|
| `blue` | adani-blue | Total calls, neutral metrics |
| `success` | adani-success | Deflected/contained calls |
| `danger` | adani-danger | Agent handover, escalation |
| `gold` | adani-gold | Disconnected calls, recording |

---

## Data Flow

```
1. USER OPENS APP
        │
        ▼
2. __root.tsx checks localStorage("token")
   └── No token → redirect to /login
   └── Token found → render app
        │
        ▼
3. DashboardContext mounts
   └── Calls loadAndCache(token, start-90days, today)
        │
        ▼
4. adaniClient.fetchAllSessions()
   └── Paginated GET requests (100/page, up to 500 pages)
   └── Detects API response shape (5 variants)
   └── Stops on empty page
        │
        ▼
5. adaniClient.transformSessions(rawList)
   └── Deduplicates by id/dlr_id
   └── Filters test sessions
   └── For each: transformSession(raw) → Session
        │
        ▼
6. Module-level _cache populated
   allSessions stored in DashboardContext
        │
        ▼
7. USER CHANGES DATE RANGE
   └── setPreset("7") or setRange({ from, to })
   └── filteredSessions = allSessions.filter(date in range)
   └── All page KPIs recompute via useMemo
   └── No API call (client-side only)
        │
        ▼
8. AUTO-REFRESH (every 30 min)
   └── Re-fetches full 90-day window
   └── Updates allSessions + lastUpdated
   └── Toast: "Data refreshed successfully"
```

---

## Pages & Features

### 1. Executive Overview (`/`)

**Purpose:** High-level snapshot for executives and managers.

**KPI Cards (Row):**
| Card | Value | Definition |
|------|-------|-----------|
| Total Calls | `kpis.totalCalls` | All sessions with a valid id or dlr_id |
| Calls Handled | `kpis.handledCalls` | Total − Disconnected |
| Calls Disconnected | `kpis.disconnected` | Dropped before airport selected |
| Recording Coverage | `kpis.recordingCoverage %` | Sessions with non-empty recording_url |

**Charts:**
- **Call Volume Over Time** — Daily session count line chart
- **Language Distribution** — Donut pie with legend (top 5 languages)

**Export:** "DD" link at bottom-right triggers detailed CSV with sentiment + transcript.

---

### 2. Traffic & Channel Analytics (`/traffic`)

**Purpose:** Understand when and where calls happen.

**Sections:**
- **By Hour of Day** — 24-bar chart (IST time), peak hour highlighted in gold
- **By Day of Week** — 7-bar chart (Mon–Sun IST), peak day highlighted
- **Peak Insights** — Callout cards for peak hour and peak day
- **By Airport** — Horizontal bar chart (sorted by volume) + data table with avg duration
- **By Language** — Donut pie + data table

---

### 3. Bot Containment & Agent Handover (`/containment`)

**Purpose:** Measure automation success vs human escalation.

**Sections:**
- **Containment Rate Gauge** — Semi-circle gauge showing % bot-resolved
- **Agent Handover Rate Gauge** — Semi-circle gauge showing % transferred to agent
- **Containment vs Handover Trend** — Dual line chart (daily %)
- **Agent Handover Reason Analysis:**
  - Intent Not Recognized — category=miscellaneous + subcategory=others
  - Customer Requested Agent — escalated but intent was recognized
- **Reasons Over Time** — Stacked bar chart (daily breakdown)
- **Conversation Turn Count** — Avg + median turns per session
- **Turn Count Distribution** — Bar chart with filter tabs: All / Containment / Agent Handover

---

### 4. Operational Efficiency (`/operational`)

**Purpose:** Operational metrics for contact center managers.

**Top KPI Row:**
| Card | Value |
|------|-------|
| Call Deflection Rate | `kpis.containmentRate %` |
| Deflected Calls | `kpis.contained` |
| Agent Handover Calls | `kpis.escalated` |

**Chart:** Deflection Rate Trend (daily containment %)

**Bottom KPIs — Row 1 (Call Counts):**
| Total Calls | Deflected Calls | Agent Handover Calls | Disconnected Calls |
|---|---|---|---|
| blue | green | red | gold |

**Bottom KPIs — Row 2 (Avg Durations — same colour as row 1):**
| Avg Duration (Total) | Avg Duration (Deflected) | Avg Duration (Agent Handover) | Avg Duration (Disconnected) |
|---|---|---|---|
| blue | green | red | gold |

---

### 5. Compliance & Risk (`/compliance`)

**Purpose:** Audit-readiness and recording coverage tracking.

**KPI Cards:**
- Recording Coverage % (large, gold)
- Recorded Calls count
- Days With Gaps (<99%) — days where coverage fell below threshold

**Chart:** Daily Recording Coverage bar chart (bars below 99% flagged red, reference line at 99%)

**Gap Alerts Table:** Date, Total Calls, Recorded, Missing, Coverage % for each non-compliant day.

**Threshold:** 99% — configurable in `compliance.tsx`

---

## Core Library

### `src/lib/config.ts`

```typescript
export const ADANI_CONFIG = {
  API_URL: "https://aicc.adani.com/api/voicebot/sessions/",
  BOT_ID: "00e8fd53-5bdb-441b-875c-6fb3bb28c094",
  PAGE_SIZE: 100,       // records per API page
  MAX_PAGES: 500,       // safety cap on pagination
  DEFAULT_DAYS: 90,     // initial data window
  AUTO_REFRESH_MS: 1_800_000,  // 30 minutes
};
```

Also exports:
- `AIRPORT_CODE_MAP` — Maps API airport codes (e.g., `"csmia"`) to display names (e.g., `"Mumbai"`)
- `AIRPORT_LEGACY_MAP` — Normalises legacy/misspelled names (e.g., `"bombay"` → `"Mumbai"`)

---

### `src/lib/types.ts`

#### `SessionMessage`
```typescript
interface SessionMessage {
  role: "bot" | "user";
  message: string;
  timestamp?: string;    // ISO UTC string
}
```

#### `SessionVariables`
All `@`-prefixed variables extracted from the API response. See [Variable Mappings](#variable-mappings).

#### `Session`
The normalized session object used across all pages:

```typescript
interface Session {
  // Identity
  id: string;
  dlr_id?: string;
  user_number: string;      // masked in exports: 'xxxxxxx{last5}

  // Timing
  created_at: string;       // ISO UTC
  call_duration: number;    // seconds

  // Normalized (set by transformSession)
  first_name: string;       // from @firstname1
  airport: string;          // "Not Specified" if null
  disposition: string;
  language: string;         // "Not Selected" if @languageresponse is null
  category: string;         // "Not Specified" if null
  subcategory: string;      // "Not Specified" if null
  sentiment: string;        // "positive" | "neutral" | "negative"

  // Outcome flags
  agent_handover: boolean;  // true if @agent_handover === "True"/"true"
  containment: boolean;     // !agent_handover
  abandoned: boolean;

  // Recording & Conversation
  recording_url: string | null;
  transcript: { messages: SessionMessage[] };
  summary: string;          // from call_summary field

  // Raw variables (preserved for direct metric access)
  variables: SessionVariables;
}
```

---

### `src/lib/metrics.ts`

#### Session Predicates

```typescript
isEscalated(s)         // agent_handover === true
isContained(s)         // airport !== "Not Specified" && !agent_handover
isDisconnected(s)      // airport === "Not Specified" && !agent_handover
isDeflected(s)         // @agent_handover variable is absent from session
isIntentNotRecognized(s) // escalated + category=miscellaneous + subcategory=others
isCustomerRequested(s)   // escalated + NOT intent-not-recognized
hasRecording(s)          // recording_url is non-empty string
```

#### `computeKpis(sessions): OverviewKpis`

| Field | Formula |
|-------|---------|
| `totalCalls` | sessions with valid id or dlr_id |
| `handledCalls` | totalCalls − disconnected |
| `disconnected` | sessions where isDisconnected |
| `contained` | sessions where isContained |
| `escalated` | sessions where isEscalated |
| `containmentRate` | (contained / handledCalls) × 100 |
| `escalationRate` | (escalated / handledCalls) × 100 |
| `disconnectedRate` | (disconnected / totalCalls) × 100 |
| `recordingCoverage` | (recordingCalls / totalCalls) × 100 |
| `deflectionRate` | (deflectedCalls / totalCalls) × 100 |
| `avgTurns` | sum(transcript.messages.length) / totalCalls |

#### Other Functions

| Function | Returns |
|----------|---------|
| `callsByHour(sessions)` | 24 buckets, IST hour |
| `callsByDayOfWeek(sessions)` | 7 buckets Mon–Sun, IST |
| `callsByAirport(sessions)` | Per airport: calls, pct, avgDuration |
| `callsByLanguage(sessions)` | Per language: calls, pct |
| `dailySeries(sessions, range?)` | Daily points with all counters |
| `dailyRates(sessions, range?)` | Daily percentages (containment, escalation, etc.) |
| `turnDistribution(sessions)` | Buckets: 1–2, 3–4, 5–6, 7–10, 11+ |
| `medianTurns(sessions)` | Median transcript message count |
| `avgDurationBy(sessions, pred)` | Avg call_duration for matching sessions |
| `escalationReasonOverTime(sessions, range?)` | Daily intent-not-recognized / customer-requested / unknown |
| `peakInsight(buckets)` | Bucket with highest call count |

---

## Components

### Layout Components (`src/components/layout/`)

#### `Header.tsx`
- Sticky top bar with 2px blue border
- Left: page title + subtitle (mapped from current pathname)
- Right: "Last Updated" timestamp (formatted `d MMM yyyy, h:mm a`)

#### `Sidebar.tsx`
- Fixed left navigation, collapsible (240px expanded / 60px collapsed)
- Adani blue-dark background with gold active indicator
- 5 nav links: Overview, Traffic & Channel, Bot Containment, Operational Efficiency, Compliance & Risk

#### `Toolbar.tsx`
- Date range presets: Last 7 / 30 / 60 days + Custom date picker
- "Download Full Data" → `exportFullSessionsCsv(filteredSessions, ...)`
- "Refresh Data" → manual refresh with spinner

#### `Notifications.tsx`
- `ToastHost` — Slide-in bottom-right toast, auto-dismisses after 3.5s
- `ErrorBanner` — Red top banner with retry button (shown when API errors occur)

---

### Common Components (`src/components/common/`)

#### `KpiCard`
```typescript
props: {
  icon: LucideIcon
  label: string
  value: string
  hint?: string
  tone?: "blue" | "success" | "danger" | "gold"
  size?: "sm" | "lg"
  trend?: { value: number; positive: boolean }
}
```

#### `ChartCard`
Wrapper with title, subtitle, optional action slot (e.g., alert badge), and consistent padding/border.

#### `DataTable`
Generic table with:
- Column definitions: `{ key, header, render?, align?, className? }`
- Client-side pagination
- CSV export button per-table

#### `BrandTooltip`
Recharts custom tooltip styled with Adani brand colors (white card, blue label, gold values).

---

## CSV Exports

### Standard Export (Top Toolbar Button)

**Function:** `exportFullSessionsCsv(sessions, fromDate, toDate)`
**Filename:** `adani_sessions_YYYY-MM-DD_to_YYYY-MM-DD.csv`
**Audience:** General / operations team

| Column | Source | Notes |
|--------|--------|-------|
| Call ID | `s.id` | |
| User Number | `s.user_number` | Masked: `'xxxxxxx{last5}` |
| Call Start Time (IST) | `s.created_at` | `yyyy-MM-dd HH:mm:ss` |
| Call End Time (IST) | `created_at + call_duration` | Computed |
| Call Duration ( Seconds ) | `s.call_duration` | Plain number, 2 decimal places |
| Language | `s.language` | |
| Airport | `s.airport` | |
| Category | `s.category` | |
| Subcategory | `s.subcategory` | |
| Agent Handover | `s.agent_handover` | Yes / No |
| Containment | `s.containment` | Yes / No |
| Recording Status | `s.recording_url` | Recorded / Not Recorded |
| Recording URL | `s.recording_url` | |

---

### Detailed Export — DD Link (Overview Page)

**Function:** `exportDetailedSessionsCsv(sessions, fromDate, toDate)`
**Filename:** `adani_sessions_detailed_YYYY-MM-DD_to_YYYY-MM-DD.csv`
**Audience:** Internal / data delivery team only

Includes all Standard Export columns, plus:

| Column | Source | Notes |
|--------|--------|-------|
| Sentiment | `s.sentiment` | positive / neutral / negative |
| Call Summary | `s.summary` | AI-generated call summary |
| First Name | `s.first_name` | From `@firstname1` variable |
| Transcript | `buildTranscript(s)` | All turns in one cell — see format below |

**Transcript Cell Format:**
```
[2026-04-30 11:09:51] bot: "Welcome to Adani Airports Helpline centre, I'm your virtual assistant, Avio."

[2026-04-30 11:09:56] user: "Hindi."

[2026-04-30 11:10:01] bot: "Alright, let me switch to Hindi."
```
- One row per session (bot ID)
- All bot and user turns in a single cell
- Timestamp prefixed per turn (omitted if not available)
- Double line break between turns for readability in Excel
- BOM prefix (`﻿`) on all CSVs for Excel UTF-8 compatibility

---

## API Integration

### Endpoint

```
GET https://aicc.adani.com/api/voicebot/sessions/
  ?bot_id=00e8fd53-5bdb-441b-875c-6fb3bb28c094
  &page={n}
  &page_size=100
  &start_date=YYYY-MM-DD
  &end_date=YYYY-MM-DD
Authorization: Bearer {token}
```

### Response Shape Detection

The client handles 5 different API response formats automatically:

```
1. [...] — Direct array
2. { "data": [...] } — Wrapped in data
3. { "results": [...] } — Wrapped in results
4. { "sessions": [...] } — Wrapped in sessions
5. { "data": { "sessions": [...] } } — Doubly nested
```

### Pagination

Stops fetching when:
- A page returns 0 sessions (empty page)
- `has_next` / `next` / `has_more` is falsy AND page size < 100
- `page >= total_pages`
- Safety cap of 500 pages reached

### Authentication

Bearer token stored in `localStorage.getItem("token")`. If 401 or 403 is returned, an error is thrown prompting the user to re-authenticate.

---

## Variable Mappings

All session variables are `@`-prefixed keys from the API `variables` object:

| API Variable | Session Field | Used For | Notes |
|---|---|---|---|
| `@airport_selected_1` | `airport` | Airport identification | Primary; "Not Specified" if null |
| `@bot_language` | `language` | Session language | Only read if `@languageresponse` is non-null |
| `@languageresponse` | *(null check)* | Language guard | If null → language = "Not Selected" |
| `@agent_handover` | `agent_handover` | Escalation flag | "True"/"true" → `true` |
| `@category_intent` | `category` | Call category | "Not Specified" if missing |
| `@subcategory_intent` | `subcategory` | Call subcategory | "Not Specified" if missing |
| `@call_sentiment` | `sentiment` | Sentiment label | "neutral" if missing |
| `@Disposition` | `disposition` | Call disposition | Fallback to raw `disposition` field |
| `@user_number` | `user_number` | Caller number | Fallback 1 if raw field missing |
| `@caller_number` | `user_number` | Caller number | Fallback 2 |
| `@firstname1` | `first_name` | Customer first name | DD export only |

**Non-variable API fields used directly:**

| API Field | Session Field | Notes |
|-----------|---------------|-------|
| `id` | `id` | Primary key |
| `dlr_id` | `dlr_id` | Secondary key |
| `created_at` | `created_at` | Session start timestamp (UTC ISO) |
| `call_duration` | `call_duration` | Duration in seconds |
| `recording_url` | `recording_url` | Null if not captured |
| `call_summary` | `summary` | AI-generated summary |
| `transcript` | `transcript` | `{ messages: SessionMessage[] }` |
| `user_number` | `user_number` | Primary; falls back to @variables |
| `abandoned` | `abandoned` | Boolean |
| `is_test` | *(filtered out)* | Test sessions excluded |

---

## Metrics & KPI Definitions

### Session Classification

| Type | Logic |
|------|-------|
| **Contained** | Airport is set (not "Not Specified") AND no agent handover |
| **Escalated / Agent Handover** | `@agent_handover === "True"` |
| **Disconnected** | Airport is "Not Specified" AND no agent handover (dropped before selecting airport) |
| **Deflected** | `@agent_handover` variable is entirely absent from the session |

### Rate Formulas

| KPI | Formula | Denominator |
|-----|---------|-------------|
| Containment Rate | (contained / handledCalls) × 100 | Handled (total − disconnected) |
| Agent Handover Rate | (escalated / handledCalls) × 100 | Handled |
| Disconnected Rate | (disconnected / totalCalls) × 100 | Total |
| Recording Coverage | (recordingCalls / totalCalls) × 100 | Total |
| Deflection Rate | (deflectedCalls / totalCalls) × 100 | Total |

### Handover Reasons

| Reason | Logic |
|--------|-------|
| Intent Not Recognized | Escalated + category = "miscellaneous" + subcategory = "others" |
| Customer Requested Agent | Escalated + NOT intent-not-recognized |
| Unknown | Escalated − intent-not-recognized − customer-requested |

---

## Getting Started

### Prerequisites

- Node.js 18+ or Bun 1.x
- Valid Adani portal authentication token

### Install & Run

```bash
# Install dependencies
npm install
# or
bun install

# Start dev server (http://localhost:8080)
npm run dev
# or
bun dev
```

### Build for Production

```bash
npm run build
# Output in dist/
```

### Preview Production Build

```bash
npm run preview
```

---

## Environment

No environment variables are required. The dashboard is fully client-side:

- The browser calls the Adani API directly over HTTPS
- The bearer token is stored in `localStorage` (set by the Adani portal login flow)
- No `.env` configuration needed for standard usage

---

## Deployment

### Cloudflare Workers (Recommended)

The project includes `wrangler.jsonc` for Cloudflare Workers deployment:

```bash
npx wrangler deploy
```

### Docker

```bash
docker build -t adani-voice-insights .
docker run -p 8080:8080 adani-voice-insights
```

### Static Hosting

After `npm run build`, deploy the `dist/` folder to any static host (Netlify, Vercel, S3 + CloudFront, etc.).

---

## Notes

- **IST Timezone:** All timestamps in the API are UTC. The dashboard adds +5:30 offset for IST display in traffic charts (hour-of-day, day-of-week). CSV exports show timestamps as-is from the API.
- **Compliance Threshold:** Set to 99% in `src/routes/compliance.tsx`. Change the `99` constant to adjust.
- **Auto-refresh:** Every 30 minutes via `ADANI_CONFIG.AUTO_REFRESH_MS`. Adjust in `src/lib/config.ts`.
- **Max Data Window:** 90 days by default (`ADANI_CONFIG.DEFAULT_DAYS`). Adjust in `src/lib/config.ts`.
- **Transcript in DD Export:** Internal use only. Contains full bot/user conversation — handle as sensitive data.
