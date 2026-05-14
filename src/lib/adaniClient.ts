import { ADANI_CONFIG, AIRPORT_CODE_MAP, AIRPORT_LEGACY_MAP } from "./config";
import type { Session, SessionVariables } from "./types";

// ---------------------------------------------------------------------------
// Timestamp parser
// JS Date() handles variable fractional seconds natively, but we normalise
// the Z suffix to +00:00 for consistent behaviour across all runtimes.
// ---------------------------------------------------------------------------
export function parseTimestamp(ts: string): Date {
  const normalised = ts
    .replace("Z", "+00:00")
    .replace(/(\.\d{1,3})\d*([+-])/, "$1$2"); // trim sub-ms digits
  return new Date(normalised);
}

// ---------------------------------------------------------------------------
// Session transformer — ports transformer.py::transform_session()
// ---------------------------------------------------------------------------
function transformSession(raw: Record<string, unknown>): Session {
  const variables = ((raw.variables as SessionVariables) ?? {}) as SessionVariables;

  const disposition =
    (raw.disposition as string) ||
    (variables["@Disposition"] as string) ||
    "unknown";

  // Airport — @airport_selected_1 only; null/empty → "Not Specified"
  const airportCode = variables["@airport_selected_1"];
  let airport = "Not Specified";
  if (airportCode) {
    const code = airportCode.trim().toLowerCase();
    airport = AIRPORT_CODE_MAP[code] ?? airportCode.trim();
    airport = AIRPORT_LEGACY_MAP[airport.trim().toLowerCase()] ?? airport.trim();
  }

  const language =
    variables["@languageresponse"] != null
      ? variables["@bot_language"] ?? ""
      : "Not Selected";

  const category = (variables["@category_intent"] as string) || "Not Specified";
  const subcategory = (variables["@subcategory_intent"] as string) || "Not Specified";
  const sentiment = (variables["@call_sentiment"] as string) || "neutral";

  const agentHandoverVal = variables["@agent_handover"];
  const agentHandover = agentHandoverVal === "True" || agentHandoverVal === "true";

  const firstName = (variables["@firstname1"] as string) || "";

  return {
    id: (raw.id as string) || "",
    dlr_id: raw.dlr_id as string | undefined,
    created_at: (raw.created_at as string) || "",
    first_name: firstName,
    airport,
    disposition,
    language,
    category,
    subcategory,
    sentiment,
    call_duration: (raw.call_duration as number) || 0,
    agent_handover: agentHandover,
    containment: !agentHandover,
    abandoned: (raw.abandoned as boolean) ?? false,
    user_number:
      (raw.user_number as string) ||
      (variables["@user_number"] as string) ||
      (variables["@caller_number"] as string) ||
      "unknown",
    recording_url: (raw.recording_url as string | null) ?? null,
    summary: (raw.call_summary as string) || "",
    transcript: (raw.transcript as Session["transcript"]) ?? { messages: [] },
    variables,
  };
}

// ---------------------------------------------------------------------------
// Session list transformer — ports transformer.py::transform_sessions()
// ---------------------------------------------------------------------------
function transformSessions(rawList: Record<string, unknown>[]): Session[] {
  const seen = new Set<string>();
  const result: Session[] = [];

  for (const raw of rawList) {
    const id = (raw.id as string) || (raw.dlr_id as string);
    if (!id) continue; // no usable primary key

    if (seen.has(id)) continue; // deduplicate
    seen.add(id);

    const vars = (raw.variables as Record<string, unknown>) ?? {};
    if (raw.is_test === true || vars["@is_test"] === true) continue; // test session

    try {
      result.push(transformSession(raw));
    } catch {
      // Fallback minimal record — never silently drop a session
      result.push({
        id,
        created_at: (raw.created_at as string) || "",
        first_name: "",
        airport: "Unknown",
        language: "",
        disposition: (raw.disposition as string) || "unknown",
        category: "Unknown",
        subcategory: "Unknown",
        sentiment: "neutral",
        call_duration: (raw.call_duration as number) || 0,
        agent_handover: false,
        containment: true,
        abandoned: (raw.abandoned as boolean) || false,
        user_number: (raw.user_number as string) || "unknown",
        recording_url: (raw.recording_url as string | null) ?? null,
        summary: "",
        transcript: { messages: [] },
        variables: {},
      });
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// In-memory cache — replaces cache.py
// Module-level singleton persists across React re-renders.
// ---------------------------------------------------------------------------
interface CacheState {
  sessions: Session[];
  lastUpdated: Date | null;
  isLoading: boolean;
}

const _cache: CacheState = {
  sessions: [],
  lastUpdated: null,
  isLoading: false,
};

export function getCachedSessions(): Session[] {
  return _cache.sessions;
}

export function getCacheStatus(): Readonly<CacheState> {
  return _cache;
}

function setCacheLoading(v: boolean) {
  _cache.isLoading = v;
}

function setCacheSessions(sessions: Session[]) {
  _cache.sessions = sessions;
  _cache.lastUpdated = new Date();
  _cache.isLoading = false;
}

// ---------------------------------------------------------------------------
// Paginated API fetch — replaces fetcher.py::fetch_and_cache()
// ---------------------------------------------------------------------------
async function fetchAllSessions(
  token: string | null,
  startDate: string,
  endDate: string,
): Promise<Record<string, unknown>[]> {
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const allRaw: Record<string, unknown>[] = [];

  for (let page = 1; page <= ADANI_CONFIG.MAX_PAGES; page++) {
    const url =
      `${ADANI_CONFIG.API_URL}?bot_id=${ADANI_CONFIG.BOT_ID}` +
      `&page=${page}&page_size=${ADANI_CONFIG.PAGE_SIZE}` +
      `&start_date=${startDate}&end_date=${endDate}`;

    const response = await fetch(url, { headers });

    if (response.status === 401 || response.status === 403) {
      throw new Error("Invalid or expired token. Please log in to the Adani portal again.");
    }
    if (!response.ok) {
      throw new Error(`Adani API error: ${response.status} ${response.statusText}`);
    }

    const body: unknown = await response.json();

    // Shape detection — handles 5 different API response shapes
    let pageSessions: Record<string, unknown>[] = [];

    if (Array.isArray(body)) {
      pageSessions = body as Record<string, unknown>[];
    } else if (body && typeof body === "object") {
      const b = body as Record<string, unknown>;
      const dataField = b["data"] ?? b["results"] ?? b["sessions"] ?? b["items"] ?? null;

      if (Array.isArray(dataField)) {
        pageSessions = dataField as Record<string, unknown>[];
      } else if (dataField && typeof dataField === "object") {
        // Nested: { "data": { "sessions": [...] } }
        const nested = dataField as Record<string, unknown>;
        const inner = nested["sessions"] ?? nested["results"] ?? nested["items"] ?? [];
        pageSessions = Array.isArray(inner) ? (inner as Record<string, unknown>[]) : [];
      }
    }

    if (pageSessions.length === 0) break; // empty page = done

    allRaw.push(...pageSessions);

    // Pagination termination
    let hasNext = false;
    if (body && typeof body === "object") {
      const b = body as Record<string, unknown>;
      if (b["next"] || b["has_next"] || b["has_more"]) {
        hasNext = true;
      } else {
        const cur = b["page"] ?? b["current_page"];
        const total = b["total_pages"] ?? b["last_page"] ?? b["pages"];
        if (cur != null && total != null) {
          hasNext = Number(cur) < Number(total);
        }
      }
    }

    if (!hasNext && pageSessions.length < ADANI_CONFIG.PAGE_SIZE) break;
  }

  return allRaw;
}

// ---------------------------------------------------------------------------
// Public entry point — replaces POST /api/refresh + GET /api/sessions
// ---------------------------------------------------------------------------
export async function loadAndCache(
  token: string | null,
  startDate?: string,
  endDate?: string,
): Promise<{ sessionCount: number }> {
  setCacheLoading(true);

  const today = new Date();
  const end = endDate ?? today.toISOString().slice(0, 10);
  const startFallback = new Date(today);
  startFallback.setDate(today.getDate() - ADANI_CONFIG.DEFAULT_DAYS);
  const start = startDate ?? startFallback.toISOString().slice(0, 10);

  try {
    const raw = await fetchAllSessions(token, start, end);
    const sessions = transformSessions(raw);
    setCacheSessions(sessions);
    return { sessionCount: sessions.length };
  } catch (err) {
    _cache.isLoading = false;
    throw err;
  }
}
