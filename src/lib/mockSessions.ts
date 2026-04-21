import type { Session } from "./types";

const AIRPORTS = [
  "Mumbai",
  "Ahmedabad",
  "Lucknow",
  "Mangaluru",
  "Jaipur",
  "Guwahati",
  "Thiruvananthapuram",
];
const LANGUAGES = ["english", "hindi", "marathi", "tamil", "gujarati"];
const LANGUAGE_WEIGHTS = [0.62, 0.28, 0.04, 0.03, 0.03];

const CATEGORIES = [
  "flight_info",
  "baggage",
  "check_in",
  "lounge",
  "parking",
  "miscellaneous",
];
const SUBCATEGORIES: Record<string, string[]> = {
  flight_info: ["departure", "arrival", "delay_status"],
  baggage: ["lost", "delayed", "policy"],
  check_in: ["counter_location", "online_help", "documents"],
  lounge: ["access", "location", "amenities"],
  parking: ["rates", "location", "validation"],
  miscellaneous: ["others", "feedback", "complaint"],
};

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function weighted<T>(arr: T[], weights: number[]): T {
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i < arr.length; i++) {
    acc += weights[i];
    if (r <= acc) return arr[i];
  }
  return arr[arr.length - 1];
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

// Hourly distribution — peaks at 10–14 and 18–20 (airport-style)
const HOUR_WEIGHTS = [
  0.5, 0.3, 0.2, 0.2, 0.4, 0.8, 1.4, 2.0, 2.5, 3.0, 3.6, 3.4, 3.2, 3.6, 3.0,
  2.6, 2.4, 2.8, 3.2, 2.8, 2.0, 1.4, 1.0, 0.7,
];
const HOUR_TOTAL = HOUR_WEIGHTS.reduce((a, b) => a + b, 0);

function pickHour(): number {
  const r = Math.random() * HOUR_TOTAL;
  let acc = 0;
  for (let i = 0; i < HOUR_WEIGHTS.length; i++) {
    acc += HOUR_WEIGHTS[i];
    if (r <= acc) return i;
  }
  return 12;
}

// Day of week weights — Monday peak
const DOW_WEIGHTS = [1.4, 1.6, 1.3, 1.2, 1.3, 1.1, 0.9]; // Mon-Sun

function pickDayOffset(maxDays: number): number {
  // weighted across days
  const expanded: number[] = [];
  for (let d = 0; d < maxDays; d++) {
    const dow = (new Date(Date.now() - d * 86400000).getDay() + 6) % 7; // 0=Mon
    expanded.push(DOW_WEIGHTS[dow]);
  }
  const total = expanded.reduce((a, b) => a + b, 0);
  const r = Math.random() * total;
  let acc = 0;
  for (let i = 0; i < expanded.length; i++) {
    acc += expanded[i];
    if (r <= acc) return i;
  }
  return 0;
}

function buildTranscript(turns: number) {
  const messages = [];
  for (let i = 0; i < turns; i++) {
    messages.push({
      role: i % 2 === 0 ? ("bot" as const) : ("user" as const),
      message:
        i % 2 === 0
          ? "Welcome to Adani Airports. How can I help you today?"
          : "I want to know my flight status.",
    });
  }
  return { messages };
}

let seed = 1;
function pseudoId(): string {
  seed = (seed * 9301 + 49297) % 233280;
  return `sess-${seed.toString(36)}-${Date.now().toString(36).slice(-4)}`;
}

export function generateMockSessions(count = 1800, daysBack = 90): Session[] {
  const sessions: Session[] = [];
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const dayOffset = pickDayOffset(daysBack);
    const hour = pickHour();
    const minute = Math.floor(Math.random() * 60);
    const second = Math.floor(Math.random() * 60);

    const date = new Date(now - dayOffset * 86400000);
    date.setHours(hour, minute, second, 0);

    // Decide handover type. ~32% escalate. Of those, ~55% intent-not-recognized.
    const escalateRoll = Math.random();
    let handover: string | undefined;
    let category: string;
    let subcategory: string;

    if (escalateRoll < 0.32) {
      handover = "True";
      if (Math.random() < 0.55) {
        category = "miscellaneous";
        subcategory = "others";
      } else {
        category = rand(CATEGORIES.filter((c) => c !== "miscellaneous"));
        subcategory = rand(SUBCATEGORIES[category]);
      }
    } else if (escalateRoll < 0.92) {
      // Bot handled — explicit False
      handover = "False";
      category = rand(CATEGORIES.filter((c) => c !== "miscellaneous"));
      subcategory = rand(SUBCATEGORIES[category]);
    } else {
      // Fully deflected — @agent_handover absent
      handover = undefined;
      category = rand(CATEGORIES.filter((c) => c !== "miscellaneous"));
      subcategory = rand(SUBCATEGORIES[category]);
    }

    const language = weighted(LANGUAGES, LANGUAGE_WEIGHTS);
    const airport = Math.random() < 0.94 ? rand(AIRPORTS) : "";

    // Turn count — escalations tend to be longer
    const baseTurns = handover === "True" ? 8 : 4;
    const turns = Math.max(2, Math.round(baseTurns + (Math.random() - 0.3) * 8));

    const duration = 12 + turns * (4 + Math.random() * 6) + Math.random() * 30;

    // Recording — 96% coverage with occasional bad days
    const dayBucket = Math.floor(dayOffset / 7);
    const recordingDip = dayBucket === 5 || dayBucket === 9; // simulate two bad weeks
    const hasRecording = recordingDip ? Math.random() > 0.18 : Math.random() > 0.04;

    const variables: Session["variables"] = {
      "@bot_language": language,
      "@airport_selected": airport,
      "@category_intent": category,
      "@subcategory_intent": subcategory,
      "@call_status": handover === "True" ? "TRANSFERRED" : "COMPLETED",
      "@date": `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`,
    };
    if (handover !== undefined) variables["@agent_handover"] = handover;

    sessions.push({
      id: pseudoId(),
      created_at: date.toISOString(),
      call_duration: Number(duration.toFixed(2)),
      recording_url: hasRecording
        ? `https://recordings.adani.example/${pseudoId()}.wav`
        : null,
      transcript: buildTranscript(turns),
      variables,
      sentiment: {
        compound: 0,
        positive: 0,
        negative: 0,
        neutral: 100,
      },
    });
  }

  return sessions.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}
