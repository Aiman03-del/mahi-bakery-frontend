// These accounts belong to the Mahi Bakery workspace. Keep in sync
// with the backend ALLOWED_EMAILS default in server.js — the backend
// enforces workspace isolation on every API request; this copy only
// drives UI hints (e.g. the new-workspace welcome banner).
export const ALLOWED_EMAILS = [
  "ausiaam83@gmail.com",
  "aimanuddin003@gmail.com",
  "muntasirmahi141068@gmail.com",
];

export const isAllowedEmail = (email) =>
  ALLOWED_EMAILS.includes((email || "").trim().toLowerCase());
