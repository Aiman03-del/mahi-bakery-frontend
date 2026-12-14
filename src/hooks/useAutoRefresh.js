import { useEffect, useRef } from "react";

// Replaces Socket.io realtime (which cannot run on Vercel serverless):
// re-runs `refresh` every `intervalMs` while the page is visible, and
// immediately when the tab becomes visible again. Callers should still
// refetch right after their own save, so their own change shows instantly.
export const AUTO_REFRESH_MS = 20000;

export function useAutoRefresh(refresh, deps = [], intervalMs = AUTO_REFRESH_MS) {
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    const run = () => {
      if (document.visibilityState === "visible") {
        refreshRef.current?.();
      }
    };
    const timer = setInterval(run, intervalMs);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("focus", run);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("focus", run);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
