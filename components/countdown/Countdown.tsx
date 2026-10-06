"use client";

import { useEffect, useState } from "react";
import { getEventClock } from "@/lib/event";
import { useEventWindow } from "@/components/session/SessionProvider";
import styles from "./countdown.module.css";

export function Countdown({
  hero = false,
  compact = false,
}: {
  hero?: boolean;
  compact?: boolean;
}) {
  const { window: event, offset } = useEventWindow();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setNow(Date.now() + offset);
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [offset]);
  const start = event?.startsAt ? Date.parse(event.startsAt) : NaN;
  const end = event?.endsAt ? Date.parse(event.endsAt) : NaN;
  const clock =
    now !== null && Number.isFinite(start) && Number.isFinite(end)
      ? getEventClock(now, start, end)
      : null;
  const upcoming = !clock || clock.phase === "upcoming";
  const groups = [
    ...(upcoming ? [{ unit: "days", value: clock?.days }] : []),
    { unit: "hrs", value: clock?.hours },
    { unit: "min", value: clock?.minutes },
    { unit: "sec", value: clock?.seconds },
  ];
  const label = !clock
    ? "EVENT TIME TBA"
    : clock.phase === "upcoming"
      ? "Event starts in"
      : clock.phase === "live"
        ? "Development time remaining"
        : "Development window closed";
  return (
    <div
      className={`${styles.wrap} ${hero ? styles.hero : ""} ${compact ? styles.compact : ""}`}
      data-phase={clock?.phase ?? "upcoming"}
    >
      {!clock && <p role="status">EVENT TIME TBA</p>}
      {clock && !upcoming && !hero && !compact && (
        <div className={styles.heading}>
          <span className={styles.dot} />
          <span>{label}</span>
          {clock?.phase === "live" && <span className={styles.live}>LIVE</span>}
        </div>
      )}
      <div
        className={`${styles.line} ${upcoming ? styles.fourGroups : styles.threeGroups}`}
        data-clock-line
        role="timer"
        aria-label={
          clock
            ? `${label}: ${upcoming ? `${clock.days} days, ` : ""}${clock.hours} hours, ${clock.minutes} minutes`
            : label
        }
      >
        {groups.map(({ unit, value }, index) => (
          <div key={unit} data-unit={unit} className={styles.group}>
            <span data-clock-value className={styles.value} aria-hidden="true">
              {(value === undefined ? "--" : String(value).padStart(2, "0"))
                .split("")
                .map((digit, digitIndex) => (
                  <span className={styles.digitSlot} key={digitIndex}>
                    <span className={styles.digit} key={digit}>
                      {digit}
                    </span>
                  </span>
                ))}
            </span>
            <span data-clock-unit className={styles.unit}>
              {unit}
            </span>
            {index < groups.length - 1 && (
              <span
                data-clock-colon
                className={styles.colon}
                aria-hidden="true"
              >
                :
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
