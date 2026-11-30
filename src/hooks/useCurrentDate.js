import { useEffect, useState } from "react";

// Keeps date-based screens in sync if the app stays open across midnight/year-end.
export function useCurrentDate() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timeout;
    const scheduleNextDay = () => {
      const current = new Date();
      const nextDay = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() + 1,
      );
      timeout = window.setTimeout(
        () => {
          setNow(new Date());
          scheduleNextDay();
        },
        Math.max(1000, nextDay.getTime() - current.getTime() + 250),
      );
    };
    const onFocus = () => setNow(new Date());
    scheduleNextDay();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return now;
}
