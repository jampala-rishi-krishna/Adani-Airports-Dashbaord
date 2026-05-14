import { format } from "date-fns";
import type { Session } from "./types";

function formatISTDateTime(isoString: string): string {
  if (!isoString) return "N/A";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "N/A";
  return format(date, "yyyy-MM-dd HH:mm:ss");
}

function escapeCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function maskUserNumber(num: string): string {
  if (!num || num === "unknown") return "";
  const digits = num.replace(/\D/g, "");
  if (digits.length <= 5) return digits;
  return `'xxxxxxx${digits.slice(-5)}`;
}

function buildBaseRow(s: Session): unknown[] {
  const startIST = formatISTDateTime(s.created_at);

  let endIST = "N/A";
  if (s.created_at && s.call_duration) {
    const startUtc = new Date(s.created_at);
    if (!isNaN(startUtc.getTime())) {
      endIST = formatISTDateTime(
        new Date(startUtc.getTime() + s.call_duration * 1000).toISOString(),
      );
    }
  }

  const durationSeconds = Number(s.call_duration ?? 0).toFixed(2);

  return [
    s.id,
    maskUserNumber(s.user_number),
    startIST,
    endIST,
    durationSeconds,
    s.language,
    s.airport,
    s.category,
    s.subcategory,
    s.agent_handover ? "Yes" : "No",
    s.containment ? "Yes" : "No",
    s.recording_url ? "Recorded" : "Not Recorded",
    s.recording_url ?? "",
  ];
}

function triggerDownload(csv: string, filename: string): void {
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Top button — no Sentiment column
export function exportFullSessionsCsv(
  sessions: Session[],
  fromDate: Date,
  toDate: Date,
): void {
  const from = format(fromDate, "yyyy-MM-dd");
  const to = format(toDate, "yyyy-MM-dd");

  const headers = [
    "Call ID",
    "User Number",
    "Call Start Time (IST)",
    "Call End Time (IST)",
    "Call Duration ( Seconds )",
    "Language",
    "Airport",
    "Category",
    "Subcategory",
    "Agent Handover",
    "Containment",
    "Recording Status",
    "Recording URL",
  ];

  const rows = sessions.map((s) => buildBaseRow(s).map(escapeCell));
  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  triggerDownload(csv, `adani_sessions_${from}_to_${to}.csv`);
}

function buildTranscript(s: Session): string {
  const messages = s.transcript?.messages;
  if (!messages?.length) return "";
  return messages
    .map((m) => {
      const time = m.timestamp ? `[${formatISTDateTime(m.timestamp)}] ` : "";
      return `${time}${m.role}: "${m.message}"`;
    })
    .join("\n\n");
}

// Overview bottom link — includes Sentiment + Call Summary + Transcript (DD/internal only)
export function exportDetailedSessionsCsv(
  sessions: Session[],
  fromDate: Date,
  toDate: Date,
): void {
  const from = format(fromDate, "yyyy-MM-dd");
  const to = format(toDate, "yyyy-MM-dd");

  const headers = [
    "Call ID",
    "User Number",
    "Call Start Time (IST)",
    "Call End Time (IST)",
    "Call Duration ( Seconds )",
    "Language",
    "Airport",
    "Category",
    "Subcategory",
    "Agent Handover",
    "Containment",
    "Recording Status",
    "Recording URL",
    "Sentiment",
    "Call Summary",
    "First Name",
    "Transcript",
  ];

  const rows = sessions.map((s) =>
    [...buildBaseRow(s), s.sentiment, s.summary ?? "", s.first_name ?? "", buildTranscript(s)].map(escapeCell),
  );
  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  triggerDownload(csv, `adani_sessions_detailed_${from}_to_${to}.csv`);
}
