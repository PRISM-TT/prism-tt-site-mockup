/** Organizer-confirmed event window. Replace with Express event data when connected. */
export const EVENT_START = "2026-10-14T13:00:00+05:30";
export const EVENT_END = "2026-10-15T13:00:00+05:30";
export const EVENT_DURATION_MS = 24 * 60 * 60 * 1000;

export function getEventClock(now: number, start = Date.parse(EVENT_START)) {
  const end = start + EVENT_DURATION_MS;
  const phase = now < start ? "upcoming" : now < end ? "live" : "ended";
  const remaining = Math.max(
    0,
    Math.ceil(((phase === "upcoming" ? start : end) - now) / 1000),
  );
  return {
    phase,
    days: phase === "upcoming" ? Math.floor(remaining / 86400) : 0,
    hours:
      phase === "upcoming"
        ? Math.floor((remaining % 86400) / 3600)
        : Math.floor(remaining / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
  };
}
