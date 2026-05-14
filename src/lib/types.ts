export interface SessionMessage {
  role: "bot" | "user";
  message: string;
  timestamp?: string;
}

export interface SessionVariables {
  "@bot_language"?: string;
  "@languageresponse"?: string;
  "@airport_selected"?: string;
  "@airportsName1"?: string;
  "@airport_selected_1"?: string;
  "@agent_handover"?: string;
  "@category_intent"?: string;
  "@subcategory_intent"?: string;
  "@call_status"?: string;
  "@call_sentiment"?: string;
  "@Disposition"?: string;
  "@user_number"?: string;
  "@caller_number"?: string;
  "@date"?: string;
  "@firstname1"?: string;
  [key: string]: string | undefined;
}

export interface Session {
  // Identity
  id: string;
  dlr_id?: string;
  user_number: string;

  // Timing
  created_at: string;
  call_duration: number;

  // Normalised fields set by transformSession
  first_name: string;
  airport: string;
  disposition: string;
  language: string;
  category: string;
  subcategory: string;
  sentiment: string; // label: "positive" | "neutral" | "negative"

  // Outcome flags
  agent_handover: boolean;
  containment: boolean;
  abandoned: boolean;

  // Recording
  recording_url: string | null;

  // Conversation
  transcript: { messages: SessionMessage[] };
  summary: string;

  // Raw variables (kept for metrics functions that read variables directly)
  variables: SessionVariables;
}
