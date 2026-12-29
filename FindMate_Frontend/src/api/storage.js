// LocalStorage keys, seed tags, and safe JSON read/write helpers

export const STORAGE_KEYS = {
  LOBBIES: "findmate_lobbies",
  APPLICANTS: "findmate_applicants",
  DMS: "findmate_dm_threads",
  NOTIFS: "findmate_notifications",
  REPORTS: "findmate_reports",
  TAGS: "findmate_platform_tags",
  USERS: "findmate_users",
  AUDIT_LOGS: "findmate_audit_logs",
  ANNOUNCEMENTS: "findmate_announcements",
  PENDING_IDS: "findmate_pending_lobby_ids",
  ACCEPTED_IDS: "findmate_accepted_lobby_ids",
};

export const initialTags = [
  "#gaming",
  "#valorant",
  "#fps",
  "#ranked",
  "#chill",
  "#coding",
  "#leetcode",
  "#python",
  "#hackathon",
  "#sports",
  "#basketball",
  "#study",
  "#cse416",
  "#fitness",
  "#yoga",
  "#music",
];

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn(`[Storage] Failed to read ${key}:`, err);
    return fallback;
  }
}

export function writeStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.warn(`[Storage] Failed to write ${key}:`, err);
  }
}
