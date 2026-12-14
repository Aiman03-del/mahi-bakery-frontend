// Single place for the backend address. Set VITE_API_URL in the Vercel
// frontend project to the Vercel backend URL (no trailing slash), e.g.
// VITE_API_URL=https://<backend-project>.vercel.app
// VITE_API_BASE_URL is still accepted for older local .env files.
// There is deliberately no production fallback: a wrong silent fallback
// would send saves to the old host. Local dev falls back to localhost.
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://localhost:5000" : "")
).replace(/\/$/, "");

export const API_URL = `${API_BASE_URL}/api`;

// AuthProvider registers a getter for the signed-in user's Firebase ID
// token, so every request below can carry it without each page having
// to wire up auth headers by hand. The backend checks this token on
// write routes (POST/PUT/DELETE); sending it on reads too is harmless.
let getIdToken = null;

export const setAuthTokenGetter = (getter) => {
  getIdToken = getter;
};

// fetch() wrapper: accepts a full URL or a path starting with "/"
// (resolved against API_BASE_URL) and attaches the Authorization header
// when a user is signed in.
export const apiFetch = async (url, options = {}) => {
  const fullUrl = url.startsWith("http") ? url : `${API_BASE_URL}${url}`;
  const headers = { ...(options.headers || {}) };

  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (getIdToken) {
    try {
      const token = await getIdToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      // No token available (signed out) — send the request without it
      // and let the backend decide.
    }
  }

  return fetch(fullUrl, { ...options, headers });
};
