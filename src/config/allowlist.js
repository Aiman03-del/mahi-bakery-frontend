// Only these accounts may open the dashboard. Keep in sync with the
// backend ALLOWED_EMAILS default in server.js — the backend enforces
// this on every API request; this copy only drives the UI message.
export const ALLOWED_EMAILS = [
  "ausiaam83@gmail.com",
  "aimanuddin003@gmail.com",
  "muntasirmahi141068@gmail.com",
];

export const isAllowedEmail = (email) =>
  ALLOWED_EMAILS.includes((email || "").trim().toLowerCase());
