# Adani Voice Insights - Complete Project Documentation

## 📋 Project Overview

**Avio** is an enterprise analytics dashboard for the **Adani Airports AI Voicebot** system. It provides real-time monitoring and analysis of voice bot performance across Adani's airport network, tracking call metrics, customer satisfaction, operational efficiency, and compliance metrics.

**Project Name:** adani-voice-insights  
**Type:** Full-stack React Dashboard with TypeScript  
**Deploy Target:** Cloudflare Pages Edge  
**Status:** Production-Ready

---

## 🏗️ Architecture & Tech Stack

### Frontend Framework
- **React 19.2.0** - Modern UI library with hooks
- **TanStack React Router 1.168.0** - File-based routing system
- **TanStack React Start 1.167.14** - Full-stack React framework for SSR

### Build & Deployment
- **Vite 7.3.1** - Lightning-fast build tool
- **Cloudflare Vite Plugin 1.25.5** - Edge deployment support
- **TypeScript 5.8.3** - Type-safe development
- **Bun** - JavaScript runtime & package manager

### Styling
- **Tailwind CSS 4.2.1** - Utility-first CSS framework
- **@tailwindcss/vite** - Optimized Tailwind integration with Vite

### UI Components & Icons
- **Radix UI** - 30+ headless components (accordion, dialog, dropdown, etc.)
- **Lucide React 0.575.0** - Beautiful icon library
- **class-variance-authority 0.7.1** - CSS class composition & variants
- **cmdk 1.1.1** - Command menu component

### Data & Visualization
- **Recharts 2.15.4** - React charting library (bar, line, pie, area charts)
- **TanStack React Query 5.83.0** - Server state management & data caching
- **date-fns 4.1.0** - Date manipulation & formatting

### Forms & Validation
- **React Hook Form 7.71.2** - Efficient form handling with minimal re-renders
- **@hookform/resolvers** - Zod schema validation bridge
- **Zod 3.24.2** - TypeScript-first schema validation

### Additional Libraries
- **Sonner 2.0.7** - Toast notifications
- **React Resizable Panels 4.6.5** - Draggable panel layouts
- **Vaul 1.1.2** - Drawer component
- **Embla Carousel React 8.6.0** - Carousel/slider functionality
- **tailwind-merge & clsx** - Advanced CSS class merging

### Development Tools
- **ESLint 9.32.0** - Code linting
- **Prettier 3.7.3** - Code formatting
- **TypeScript ESLint** - React-specific linting rules

---

## 📁 Project Directory Structure

```
adani-voice-insights/
├── .git/                          # Git repository
├── .gitignore                     # Git ignore rules
├── .prettierignore               # Prettier ignore patterns
├── .prettierrc                   # Prettier config (formatting rules)
├── package.json                 # NPM dependencies & scripts
├── package-lock.json            # Locked dependency versions
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite build configuration
├── wrangler.jsonc               # Cloudflare Workers config
├── bunfig.toml                  # Bun package manager config
├── bun.lockb                    # Bun lock file
├── components.json              # Shadcn/ui components config
├── eslint.config.js             # ESLint configuration
├── p0_abhinav.csv               # Sample data file
└── src/                         # Source code
    ├── router.tsx               # TanStack Router setup & error handling
    ├── routeTree.gen.ts         # Auto-generated route tree (File-based routing)
    ├── styles.css               # Global styles & Tailwind directives
    ├── routes/                  # Page routes (TanStack file-based routing)
    │   ├── __root.tsx           # Root layout with providers & shell
    │   ├── index.tsx            # / - Executive Overview page
    │   ├── traffic.tsx          # /traffic - Traffic & Channel Analytics
    │   ├── operational.tsx      # /operational - Operational Efficiency metrics
    │   ├── containment.tsx      # /containment - Bot Containment & Escalation
    │   └── compliance.tsx       # /compliance - Compliance & Recording Coverage
    ├── context/
    │   └── DashboardContext.tsx # Global state management (sessions, date range)
    ├── components/
    │   ├── common/              # Reusable dashboard components
    │   │   ├── KpiCard.tsx      # KPI metric cards with trends
    │   │   ├── ChartCard.tsx    # Container wrapper for charts
    │   │   ├── DataTable.tsx    # Reusable data table component
    │   │   ├── BrandTooltip.tsx # Custom branded tooltips
    │   │   ├── EmptyState.tsx   # No data / empty state component
    │   │   └── Skeletons.tsx    # Loading skeleton screens
    │   ├── layout/              # Page structure components
    │   │   ├── Header.tsx       # Top header bar with page title
    │   │   ├── Sidebar.tsx      # Left navigation sidebar
    │   │   ├── Toolbar.tsx      # Date range & refresh controls
    │   │   └── Notifications.tsx # Toast & error notifications
    │   └── ui/                  # Radix UI primitives (30+ components)
    │       ├── accordion.tsx
    │       ├── alert-dialog.tsx
    │       ├── alert.tsx
    │       ├── avatar.tsx
    │       ├── badge.tsx
    │       ├── breadcrumb.tsx
    │       ├── button.tsx
    │       ├── calendar.tsx
    │       ├── card.tsx
    │       ├── carousel.tsx
    │       ├── chart.tsx
    │       ├── checkbox.tsx
    │       ├── collapsible.tsx
    │       ├── command.tsx
    │       ├── context-menu.tsx
    │       ├── dialog.tsx
    │       ├── drawer.tsx
    │       ├── dropdown-menu.tsx
    │       ├── form.tsx
    │       ├── hover-card.tsx
    │       ├── input-otp.tsx
    │       ├── input.tsx
    │       ├── label.tsx
    │       ├── menubar.tsx
    │       ├── navigation-menu.tsx
    │       ├── pagination.tsx
    │       ├── popover.tsx
    │       ├── progress.tsx
    │       ├── radio-group.tsx
    │       ├── resizable.tsx
    │       ├── scroll-area.tsx
    │       ├── select.tsx
    │       ├── separator.tsx
    │       ├── sheet.tsx
    │       ├── sidebar.tsx
    │       ├── skeleton.tsx
    │       ├── slider.tsx
    │       ├── sonner.tsx
    │       ├── switch.tsx
    │       ├── table.tsx
    │       ├── tabs.tsx
    │       ├── textarea.tsx
    │       ├── toggle-group.tsx
    │       ├── toggle.tsx
    │       └── tooltip.tsx
    ├── hooks/
    │   └── use-mobile.tsx       # Mobile breakpoint detection hook
    └── lib/
        ├── types.ts             # TypeScript interfaces & type definitions
        ├── metrics.ts           # KPI calculation functions
        ├── mockSessions.ts      # Mock data generator (2,200 sessions)
        ├── exportCsv.ts         # CSV export functionality
        └── utils.ts             # Utility functions (cn, classname merge)
```

---

## 🔑 Key Files Explained

### 1. **Configuration Files**

#### `package.json`
**Purpose:** NPM package manifest with all dependencies and build scripts.

**Key Scripts:**
```json
{
  "scripts": {
    "dev": "vite dev",           // Start development server
    "build": "vite build",       // Production build
    "build:dev": "vite build --mode development",  // Development build
    "preview": "vite preview",   // Preview production build
    "lint": "eslint .",          // Run code linting
    "format": "prettier --write ." // Format code with Prettier
  }
}
```

**Key Dependencies:** React, TanStack Router, TailwindCSS, Recharts, React Query, Zod, Radix UI, etc.

---

#### `tsconfig.json`
**Purpose:** TypeScript compiler configuration.
- Targets modern ES2020
- Enables JSX with React17 mode
- Path aliases (@/ = src/)
- Strict type checking enabled

---

#### `vite.config.ts`
**Purpose:** Vite build configuration for optimal development and production builds.
- React SWC plugin for fast JSX compilation
- TailwindCSS Vite integration
- Cloudflare Vite plugin for edge deployment
- Path aliases configuration

---

#### `wrangler.jsonc`
**Purpose:** Cloudflare Workers configuration for edge deployment.
- Defines worker compatibility
- Environment variables
- Route definitions

---

### 2. **Core Application Files**

#### `src/router.tsx`
**Purpose:** TanStack Router setup and error handling.

**Key Features:**
- Creates router instance from auto-generated route tree
- Defines `DefaultErrorComponent` for error boundaries
- Global error handling with retry functionality
- Scroll restoration on navigation
- Shows dev-only error details in development mode

**Code:**
```typescript
export const getRouter = () => {
  const router = createRouter({
    routeTree,                      // File-based routes
    scrollRestoration: true,        // Restore scroll position
    defaultErrorComponent: DefaultErrorComponent,  // Global error handler
  });
  return router;
};
```

---

#### `src/routeTree.gen.ts`
**Purpose:** Auto-generated file by TanStack Router plugin.
- Creates hierarchical route tree from file-based routing
- Auto-updates when new route files are added
- Should NOT be manually edited

---

#### `src/styles.css`
**Purpose:** Global styles and Tailwind CSS directives.
- Tailwind CSS layers (@tailwind directives)
- Custom CSS variables for Adani branding colors
- Global reset & base styles

---

### 3. **Route Files** (`src/routes/`)

#### `src/routes/__root.tsx`
**Purpose:** Root layout component - defines page shell and global providers.

**Key Components:**
- **RootShell:** HTML structure (`<html>`, `<head>`, `<body>`)
- **RootComponent:** Wraps entire app with providers and layout
- **NotFoundComponent:** 404 page

**Layout Structure:**
```
<DashboardProvider>
  <div class="flex">
    <Sidebar />          // Left navigation
    <div class="flex flex-col">
      <Header />         // Top header bar
      <Toolbar />        // Date range & refresh controls
      <ErrorBanner />    // Error notifications
      <main>
        <Outlet />       // Page content (dynamic)
      </main>
    </div>
    <ToastHost />        // Toast notifications
  </div>
</DashboardProvider>
```

**Purpose:** All pages inherit this layout

---

#### `src/routes/index.tsx` (Overview Page)
**Route:** `/`  
**Purpose:** Executive summary dashboard with key KPIs.

**Key Metrics Displayed:**
1. **Total Calls** - Total voicebot interactions
2. **Containment Rate** - % of calls handled without escalation
3. **Escalation Rate** - % of calls requiring human transfer
4. **Recording Coverage** - % of calls with audio recordings

**Visualizations:**
- Daily call trend line chart
- Language distribution pie chart
- Call time series across date range
- Trending indicators showing growth/decline

**Data Functions:**
```typescript
const kpis = computeKpis(filteredSessions);  // Calculate KPIs
const daily = dailySeries(filteredSessions, range);  // Daily trend
const langs = callsByLanguage(filteredSessions);  // Language breakdown
```

---

#### `src/routes/traffic.tsx` (Traffic & Channel Analytics)
**Route:** `/traffic`  
**Purpose:** Call volume distribution analysis across time, geography, and language.

**Key Analytics:**
1. **Call Volume by Hour** - Hourly distribution (IST timezone)
2. **Call Volume by Day of Week** - Weekly patterns
3. **Calls by Airport** - Geographic distribution across Adani airports
4. **Calls by Language** - Language selection trends
5. **Peak Insights** - Busiest hour and day notifications

**Visualizations:**
- Bar chart: Hourly call distribution (24 hours)
- Bar chart: Day-of-week distribution
- Table: Airport/region call counts with maps
- Pie chart: Language distribution

**Data Functions:**
```typescript
const byHour = callsByHour(filteredSessions);      // Hour distribution
const byDow = callsByDayOfWeek(filteredSessions);  // Day distribution
const byAirport = callsByAirport(filteredSessions);// Geographic data
const byLang = callsByLanguage(filteredSessions);  // Language data
```

---

#### `src/routes/operational.tsx` (Operational Efficiency)
**Route:** `/operational`  
**Purpose:** Call deflection and contact center efficiency metrics.

**Key Metrics:**
1. **Call Deflection Rate** - % of calls deflected to other channels
2. **Escalation Reasons Over Time** - Why calls are escalated
3. **Sentiment Analysis** - Customer sentiment distribution
4. **Intent Recognition** - Call categorization accuracy

**Visualizations:**
- Daily deflection rate trend line
- Escalation reason breakdown (pie chart)
- Sentiment distribution (gauge/pie)
- Top intents table

---

#### `src/routes/containment.tsx` (Bot Containment & Escalation)
**Route:** `/containment`  
**Purpose:** Bot success rate and escalation analysis.

**Key Metrics:**
1. **Containment Rate Gauge** - % of calls fully handled by bot
2. **Escalation Rate Gauge** - % of calls requiring agent
3. **Escalation Reasons:**
   - Intent Not Recognized
   - Customer Requested Transfer
   - System Error/Fallback
4. **Conversation Turns Distribution** - Average exchanges per call

**Visualizations:**
- Semi-circular gauge charts for containment/escalation
- Daily containment rate trend
- Escalation reason tiles with counts
- Histogram of conversation turn counts

**Data Functions:**
```typescript
const kpis = computeKpis(filteredSessions);              // Overall rates
const rates = dailyRates(filteredSessions, range);      // Daily trends
const reasons = escalationReasonOverTime(...);          // Reason breakdown
const turns = turnDistribution(filteredSessions);       // Turn counts
```

---

#### `src/routes/compliance.tsx` (Compliance & Recording Coverage)
**Route:** `/compliance`  
**Purpose:** Audit-ready metrics and recording coverage analysis.

**Key Metrics:**
1. **Recording Coverage** - % of calls with audio recordings
2. **Record Status Breakdown** - Recorded vs. Not Recorded vs. Missing
3. **Daily Recording Trend** - Coverage trend over time
4. **Recording Compliance** - Audio recording presence verification

**Visualizations:**
- Recording coverage gauge
- Daily coverage trend line
- Recording status pie chart
- Compliance score indicator

---

### 4. **Context & State Management** (`src/context/`)

#### `src/context/DashboardContext.tsx`
**Purpose:** Global state management for dashboard-wide data and filters.

**State Properties:**
```typescript
interface DashboardContextValue {
  // Data
  allSessions: Session[];           // All sessions (unfiltered)
  filteredSessions: Session[];      // Sessions within selected date range
  
  // Date Range
  range: { from: Date; to: Date };  // Current date range
  preset: "7" | "30" | "90" | "custom";  // Preset or custom
  setRange: (r: DateRange) => void;
  setPreset: (p: DateRangePreset) => void;
  
  // Loading States
  loading: boolean;                 // Initial data load
  refreshing: boolean;              // Manual refresh in progress
  
  // Timing
  lastUpdated: Date | null;         // Last data refresh timestamp
  refresh: () => Promise<void>;     // Manual data refresh function
  
  // Error Handling
  error: string | null;             // Error message
  
  // Toast Notifications
  toast: ToastState | null;         // Current toast message
  dismissToast: () => void;         // Close toast
}
```

**Key Functions:**

1. **`makeRange(preset)`** - Generates DateRange for preset durations
   ```typescript
   // 7 days: from today-6 to today
   // 30 days: from today-29 to today
   // 90 days: from today-89 to today
   ```

2. **`loadData(isRefresh)`** - Loads mock session data
   - Simulates network latency (600ms initial, 900ms refresh)
   - Generates 2,200 mock sessions from `generateMockSessions()`
   - Shows success/error toast notifications

3. **`filteredSessions` (useMemo)** - Filters sessions by date range
   - Compares `session.created_at` with `range.from` and `range.to`
   - Only returns sessions within selected period

4. **`showToast(message, tone)`** - Display toast notification
   - Automatically dismisses after 3.5 seconds
   - Supports "success" and "error" tones

**Provider Hook:**
```typescript
export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside DashboardProvider");
  return ctx;
}
```

---

### 5. **Common Components** (`src/components/common/`)

#### `src/components/common/KpiCard.tsx`
**Purpose:** Reusable KPI metric card component.

**Props:**
```typescript
interface KpiCardProps {
  icon: LucideIcon;           // Icon from Lucide
  label: string;              // Metric label
  value: string;              // Metric value (formatted)
  hint?: string;              // Subtitle/hint text
  trend?: {
    value: number;            // Trend percentage
    positive: boolean;        // Up (green) or down (red)
  };
  tone?: "blue" | "gold" | "success" | "danger";
  size?: "default" | "lg";
}
```

**Features:**
- Color-coded backgrounds based on tone
- Optional trend indicator with arrow icon
- Hover state with shadow
- Responsive sizing

**Example Usage:**
```tsx
<KpiCard
  icon={PhoneCall}
  label="Total Calls"
  value="4,230"
  hint="7 days"
  tone="blue"
  trend={{ value: 2.3, positive: true }}
/>
```

---

#### `src/components/common/ChartCard.tsx`
**Purpose:** Container wrapper for chart visualizations.

**Props:**
```typescript
interface ChartCardProps {
  title: string;              // Chart title
  subtitle?: string;          // Optional subtitle
  children: ReactNode;        // Chart content
  className?: string;         // Extra CSS classes
  action?: ReactNode;         // Action button (export, refresh, etc.)
}
```

**Features:**
- Card styling with border and shadow
- Title and subtitle header
- Optional action button/control
- Children rendered as chart content

---

#### `src/components/common/DataTable.tsx`
**Purpose:** Reusable data table component for tabular data display.

**Features:**
- Sortable columns
- Responsive design
- Pagination support
- Search/filter capabilities
- Fixed header with scrollable body

---

#### `src/components/common/BrandTooltip.tsx`
**Purpose:** Custom branded tooltip for chart interactions.

**Features:**
- Custom styling matching Adani brand colors
- Shows data point values on chart hover
- Responsive positioning

---

#### `src/components/common/EmptyState.tsx`
**Purpose:** Display empty state when no data is available.

**Features:**
- Icon and message
- CTA button to reload or adjust filters
- Consistent styling across dashboard

---

#### `src/components/common/Skeletons.tsx`
**Purpose:** Loading skeleton screens for data fetching.

**Components:**
- `PageSkeleton` - Full page loading state
- `CardSkeleton` - Single card placeholder
- `ChartSkeleton` - Chart loading state
- Animated shimmer effect

---

### 6. **Layout Components** (`src/components/layout/`)

#### `src/components/layout/Sidebar.tsx`
**Purpose:** Left navigation sidebar with collapsible menu.

**Navigation Items:**
```typescript
const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/traffic", label: "Traffic & Channel", icon: PhoneCall },
  { to: "/containment", label: "Bot Containment", icon: Bot },
  { to: "/operational", label: "Operational Efficiency", icon: Settings2 },
  { to: "/compliance", label: "Compliance & Risk", icon: ShieldCheck },
];
```

**Features:**
- Collapsible menu (hidden text, icons only when collapsed)
- Active link highlighting with gold indicator bar
- Hover effects
- Responsive width transition
- Branding with Adani logo and AVIO title

---

#### `src/components/layout/Header.tsx`
**Purpose:** Top header bar with page title and last-updated timestamp.

**Features:**
- Dynamic title/subtitle based on current route
- Last updated timestamp display
- Fixed position with z-index management
- Brand blue top border

**Page Titles:**
```typescript
const TITLES = {
  "/": { title: "Executive Overview", subtitle: "..." },
  "/traffic": { title: "Traffic & Channel Analytics", subtitle: "..." },
  "/containment": { title: "Bot Containment & Escalation", subtitle: "..." },
  "/operational": { title: "Operational Efficiency", subtitle: "..." },
  "/compliance": { title: "Compliance & Risk", subtitle: "..." },
};
```

---

#### `src/components/layout/Toolbar.tsx`
**Purpose:** Date range selection and refresh controls.

**Features:**
- Preset date range buttons (7, 30, 90 days)
- Custom date range picker
- Refresh button with loading state
- Last refresh timestamp
- Mobile-responsive layout

---

#### `src/components/layout/Notifications.tsx`
**Purpose:** Toast notifications and error banner system.

**Components:**
1. **`ToastHost`** - Container for toast notifications
2. **`ErrorBanner`** - Full-width error message banner
3. **Toast Types:**
   - Success: Green tone
   - Error: Red tone
   - Auto-dismiss after 3.5s

---

### 7. **UI Components** (`src/components/ui/`)

**Purpose:** Radix UI primitive components (headless, unstyled).

**Components Include:**
- `accordion.tsx` - Collapsible content sections
- `alert-dialog.tsx` - Confirmation dialogs
- `button.tsx` - Button component with variants
- `calendar.tsx` - Date picker calendar
- `card.tsx` - Card container
- `checkbox.tsx` - Checkbox input
- `dialog.tsx` - Modal dialog
- `dropdown-menu.tsx` - Dropdown menu
- `form.tsx` - Form wrapper with React Hook Form integration
- `input.tsx` - Text input field
- `popover.tsx` - Popover tooltip
- `select.tsx` - Dropdown select
- `slider.tsx` - Range slider
- `switch.tsx` - Toggle switch
- `table.tsx` - Data table primitives
- `tabs.tsx` - Tab navigation
- `textarea.tsx` - Multi-line text input
- `tooltip.tsx` - Tooltip component
- And 20+ more...

**Pattern:** All components use `cn()` utility for class merging and are styled with Tailwind CSS CDN.

---

### 8. **Hooks** (`src/hooks/`)

#### `src/hooks/use-mobile.tsx`
**Purpose:** Detect if viewport is mobile-sized.

**Usage:**
```typescript
const isMobile = useIsMobile();  // true if width < 768px
```

**Implementation:** Uses window resize listener and Tailwind breakpoints.

---

### 9. **Utility Functions & Types** (`src/lib/`)

#### `src/lib/types.ts`
**Purpose:** TypeScript type definitions for entire application.

**Key Types:**

1. **`SessionMessage`** - Individual message in conversation
```typescript
interface SessionMessage {
  role: "bot" | "user";      // Who sent the message
  message: string;            // Message text
  timestamp?: string;         // Optional message timestamp
}
```

2. **`SessionVariables`** - Bot conversation context variable metadata
```typescript
interface SessionVariables {
  "@bot_language"?: string;       // Language: "en", "hi", etc.
  "@airport_selected"?: string;   // Airport ID: "DEL", "BLR", etc.
  "@agent_handover"?: string;     // Escalation: "True" or "False"
  "@category_intent"?: string;    // Intent category
  "@subcategory_intent"?: string; // Intent subcategory
  "@call_status"?: string;        // Call status
  "@call_sentiment"?: string;     // Sentiment
  "@date"?: string;               // Date of call
  [key: string]: string | undefined;  // Dynamic fields
}
```

3. **`Session`** - Complete voicebot session record
```typescript
interface Session {
  id: string;                    // Unique session ID
  created_at: string;            // UTC ISO timestamp
  call_duration: number;         // Duration in seconds
  recording_url: string | null;  // URL to audio recording
  transcript: {
    messages: SessionMessage[];  // Conversation messages
  };
  variables: SessionVariables;   // Bot variables/context
  sentiment?: {                  // Sentiment analysis results
    compound: number;            // -1 (negative) to 1 (positive)
    positive: number;            // 0-1 score
    negative: number;            // 0-1 score
    neutral: number;             // 0-1 score
  };
}
```

---

#### `src/lib/metrics.ts`
**Purpose:** Analytics calculation functions for KPI computation.

**Classification Functions:**

1. **`isEscalated(session)`** - Returns true if call was escalated
   ```typescript
   s.variables?.["@agent_handover"] === "True"
   ```

2. **`isContained(session)`** - Returns true if call was fully handled by bot
   ```typescript
   s.variables?.["@agent_handover"] !== "True"
   ```

3. **`isDeflected(session)`** - Returns true if call was deflected to other channel
   ```typescript
   !("@agent_handover" in (s.variables || {}))
   ```

4. **`hasRecording(session)`** - Returns true if call has audio recording
   ```typescript
   !!s.recording_url && s.recording_url.trim() !== ""
   ```

5. **`isIntentNotRecognized(session)`** - Bot didn't understand intent
   - `isEscalated(s) && MISC_OTHERS(s)`

**Aggregation Functions:**

1. **`computeKpis(sessions): OverviewKpis`** - Calculate main KPIs
   ```typescript
   return {
     totalCalls: sessions.length,
     containmentRate: (contained / total) * 100,           // 0-100
     escalationRate: (escalated / total) * 100,            // 0-100
     recordingCoverage: (recorded / total) * 100,          // 0-100
     deflectionRate: (deflected / total) * 100,            // 0-100
     avgTurns: turnsTotal / total,                         // Average
   }
   ```

2. **`callsByHour(sessions)`** - Calls per hour of day (IST timezone)
   - Adds +5h30m offset to UTC timestamps
   - Returns 24 buckets (0-23 hours)
   - Shows peak hours

3. **`callsByDayOfWeek(sessions)`** - Calls per day
   - 7 buckets: Mon-Sun
   - Helpful for identifying traffic patterns

4. **`callsByLanguage(sessions)`** - Language distribution
   - Aggregates by `@bot_language` variable
   - Shows preference trends

5. **`callsByAirport(sessions)`** - Geographic distribution
   - Aggregates by `@airport_selected` variable
   - Shows calls per airport location

6. **`dailySeries(sessions, range)`** - Daily call trend
   - Generates data points for line chart
   - Shows trend over selected date range

7. **`dailyRates(sessions, range)`** - Daily containment/escalation rates
   - Trend line for containment % over time
   - Identifies rate changes

8. **`escalationReasonOverTime(sessions, range)`** - Why calls escalated
   - Breakdown by reason (intent not recognized, customer requested, etc.)
   - Time series or category breakdown

9. **`turnDistribution(sessions)`** - Conversation exchange patterns
   - Histogram of turn counts
   - Shows average conversation length

10. **`medianTurns(sessions)`** - Median number of turns per conversation

---

#### `src/lib/mockSessions.ts`
**Purpose:** Generate realistic mock session data for development/demo.

**Function:** `generateMockSessions(count: number, days: number): Session[]`

**Features:**
- Generates `count` realistic session records
- Spans `days` past from today
- Simulates:
  - Random call durations
  - Realistic timestamps (distributed across hours/days)
  - Bot language selection (English, Hindi, etc.)
  - Airport selection from Adani network
  - Random escalation decisions
  - Intent categories and subcategories
  - Sentiment analysis scores
  - Recording URLs (some calls unrecorded)
  - Conversation transcripts with bot/user messages

**Example:** `generateMockSessions(2200, 90)` creates 2,200 sessions spanning 90 days

**Usage in Production:**
- Currently used for demo/development
- Easy to replace with real API endpoint

---

#### `src/lib/exportCsv.ts`
**Purpose:** Client-side CSV export functionality.

**Function:** `exportToCsv<T>(filename: string, rows: T[], columns: ColumnConfig[])`

**Parameters:**
```typescript
columns: Array<{
  key: keyof T;      // Data object property
  header: string;    // CSV column header
}>
```

**Features:**
- Converts JSON objects to CSV format
- Handles special characters (quotes, commas)
- Properly quotes fields containing delimiters
- Creates Blob and triggers browser download
- Auto-appends `.csv` extension if missing

**Example Usage:**
```typescript
exportToCsv("sessions.csv", filteredSessions, [
  { key: "id", header: "Session ID" },
  { key: "created_at", header: "Date" },
  { key: "call_duration", header: "Duration (s)" },
]);
```

---

#### `src/lib/utils.ts`
**Purpose:** Utility helper functions.

**`cn(...inputs: ClassValue[]): string`** - Class name merger
- Uses `clsx` for condition-based classes
- Uses `tailwind-merge` to resolve Tailwind conflicts
- Safe merging of Tailwind utility classes

**Example:**
```typescript
cn("px-4 py-2", condition && "bg-blue-500", "px-6")  // Safe merge
```

---

## 🎨 Design System & Branding

### Color Palette (Adani Branding)
```css
--adani-blue: #003366        /* Primary brand color */
--adani-blue-dark: #001a33   /* Darker shade */
--adani-blue-mid: #1a5fa0    /* Medium shade */
--adani-gold: #d4af37        /* Accent color */
--adani-gold-light: #e8d4a8  /* Light accent */
--adani-success: #10b981     /* Success/positive */
--adani-danger: #ef4444      /* Danger/negative */
--adani-warning: #f59e0b     /* Warning/caution */
--adani-gray-dark: #1f2937   /* Dark text */
--adani-gray-mid: #6b7280    /* Medium text */
--adani-gray-light: #e5e7eb  /* Light backgrounds */
```

### Typography
- **Display Font:** Montserrat (bold, headers)
- **Body Font:** DM Sans (regular text)
- **Monospace Font:** JetBrains Mono (code/numbers)

### Spacing & Sizing
- **All responsive** via Tailwind breakpoints
- **Mobile-first** design approach
- **Max content width:** 1440px

---

## 🔄 Data Flow Architecture

```
┌─────────────────────────────────────────┐
│      DashboardProvider (Context)        │
│  - Holds all sessions & filtered view   │
│  - Manages date range filters           │
│  - Handles data loading & refresh       │
└──────────────┬──────────────────────────┘
               │ useDashboard()
               ▼
      ┌────────────────────┐
      │   Route Pages      │
      │  (index, traffic,  │
      │   containment,     │
      │   operational,     │
      │   compliance)      │
      └────────┬───────────┘
               │ useMemo()
               ▼
    ┌──────────────────────────┐
    │  Metrics Calculation     │
    │ (metrics.ts functions)   │
    └────────┬─────────────────┘
             │
             ▼
    ┌──────────────────────────┐
    │ Chart Data & KPI Values  │
    └────────┬─────────────────┘
             │
             ▼
    ┌──────────────────────────┐
    │  Dashboard Components    │
    │  - KpiCard               │
    │  - ChartCard + Recharts  │
    │  - DataTable             │
    │  - BrandTooltip          │
    └──────────────────────────┘
```

---

## 🚀 Running the Application

### Development
```bash
# Install dependencies
bun install

# Start development server (http://localhost:5173)
bun run dev

# Run linting
bun run lint

# Format code
bun run format
```

### Production Build
```bash
# Build for production
bun run build

# Preview production build
bun run preview

# Deploy to Cloudflare
wrangler deploy
```

---

## 📊 Key Features & Components Summary

| Feature | Route | Components | APIs/Functions |
|---------|-------|-----------|-----------------|
| **Executive Overview** | `/` | KpiCard, ChartCard, LineChart, PieChart | `computeKpis()`, `dailySeries()`, `callsByLanguage()` |
| **Traffic Analytics** | `/traffic` | BarChart, PieChart, DataTable, Insights | `callsByHour()`, `callsByDayOfWeek()`, `callsByAirport()`, `peakInsight()` |
| **Bot Containment** | `/containment` | Gauge, LineChart, ReasonTiles, Histogram | `isEscalated()`, `isContained()`, `escalationReasonOverTime()`, `turnDistribution()` |
| **Operational Efficiency** | `/operational` | LineChart, PieChart, DataTable | `dailyRates()`, Sentiment analysis |
| **Compliance & Risk** | `/compliance` | Gauge, LineChart, StatusChart | `hasRecording()`, Recording coverage tracking |
| **Global Navigation** | — | Sidebar, Header, Toolbar | Link navigation, Date filtering |
| **State Management** | — | DashboardContext | `useDashboard()`, Session filtering |
| **Notifications** | — | ToastHost, ErrorBanner | Toast notifications, Error handling |

---

## 🔗 APIs & External Integrations

1. **No real backend API** - Currently uses mock data generator
   - **Location:** `src/lib/mockSessions.ts`
   - **Generates:** 2,200 sessions spanning 90 days
   - **Easy to replace** with actual API endpoint in `DashboardContext.loadData()`

2. **Cloudflare Workers** - Edge deployment
   - Configured via `wrangler.jsonc`
   - Deployed to Cloudflare Pages

3. **Recharts** - Chart visualization library
   - No API, local charting library
   - Used for all visualizations

---

## ✅ Project Status

**Current State:** Production-Ready Demo
- ✅ Full dashboard with 5 analytical pages
- ✅ Real-time data refresh
- ✅ CSV export functionality
- ✅ Mobile-responsive design
- ✅ Error handling & loading states
- ✅ Type-safe with TypeScript
- ⏳ Ready for production API integration

---

## 🔮 Future Enhancements

1. **Backend API Integration**
   - Replace mock data with real API calls
   - Add authentication/authorization

2. **Advanced Filtering**
   - Filter by airport, language, sentiment
   - Custom report generation

3. **Predictive Analytics**
   - AI-powered insights
   - Anomaly detection

4. **Real-time Updates**
   - WebSocket integration for live data
   - Automatic refresh intervals

5. **User Preferences**
   - Save dashboard layouts
   - Custom KPI dashboards
   - Theme switching

---

## 📝 Notes for Developers

1. **Adding New Routes:**
   - Create file in `src/routes/` (e.g., `src/routes/analytics.tsx`)
   - TanStack Router auto-generates route tree
   - Add to Sidebar navigation

2. **Adding New Metrics:**
   - Add calculation function to `src/lib/metrics.ts`
   - Use TypeScript for type safety
   - Export from metrics and use in components

3. **Styling:**
   - Use Tailwind CSS utility classes
   - Refer to `--adani-*` CSS variables for branding colors
   - Use `cn()` utility for class merging

4. **Error Handling:**
   - Use error boundaries (router.tsx)
   - Show toast notifications for user feedback
   - Graceful fallbacks for empty states

5. **Performance:**
   - Use `useMemo()` for expensive calculations
   - Use React Query for API data caching
   - Lazy load routes with TanStack Router

---

## 🎯 Project Summary

**Avio** is a modern, enterprise-grade analytics dashboard for monitoring Adani's AI Voicebot system. Built with React 19, TanStack Router, TypeScript, and Tailwind CSS, it provides real-time insights into call volume, bot containment, escalation rates, and compliance metrics across the Adani airport network. The application is fully type-safe, responsive, and ready for production deployment to Cloudflare Edge.

---

*Documentation Generated: 2026*  
*Last Updated: April 21, 2026*
