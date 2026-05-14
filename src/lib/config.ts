export const ADANI_CONFIG = {
  API_URL: "https://aicc.adani.com/api/voicebot/sessions/",
  BOT_ID: "00e8fd53-5bdb-441b-875c-6fb3bb28c094",
  PAGE_SIZE: 100,
  MAX_PAGES: 500,
  DEFAULT_DAYS: 90,
  AUTO_REFRESH_MS: 30 * 60 * 1000,
} as const;

// @airport_selected_1 carries short codes — map to display names
export const AIRPORT_CODE_MAP: Record<string, string> = {
  csmia: "Mumbai",
  ahmedabad: "Ahmedabad",
  lucknow: "Lucknow",
  mangaluru: "Mangaluru",
  thiruvananthapuram: "Thiruvananthapuram",
  guwahati: "Guwahati",
  navi_mumbai: "Navi Mumbai",
  jaipur: "Jaipur",
};

// Legacy / misspelled display-name corrections (keyed lowercase)
export const AIRPORT_LEGACY_MAP: Record<string, string> = {
  bombay: "Mumbai",
  mumbai: "Mumbai",
  "general enquiry": "General Inquiry",
  "general inquiry": "General Inquiry",
};
