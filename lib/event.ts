/** Browser clock calculations require the authoritative Express event window. */
export function getEventClock(now: number, start: number, end: number) {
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
