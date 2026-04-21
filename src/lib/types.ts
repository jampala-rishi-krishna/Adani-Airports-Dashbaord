export interface SessionMessage {
  role: "bot" | "user";
  message: string;
  timestamp?: string;
}

export interface SessionVariables {
  "@bot_language"?: string;
  "@airport_selected"?: string;
  "@agent_handover"?: string;
  "@category_intent"?: string;
  "@subcategory_intent"?: string;
  "@call_status"?: string;
  "@call_sentiment"?: string;
  "@date"?: string;
  [key: string]: string | undefined;
}

export interface Session {
  id: string;
  created_at: string;
  call_duration: number;
  recording_url: string | null;
  transcript: { messages: SessionMessage[] };
  variables: SessionVariables;
  sentiment?: {
    compound: number;
    positive: number;
    negative: number;
    neutral: number;
  };
}
