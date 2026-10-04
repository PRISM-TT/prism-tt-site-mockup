'use client';

import { Fragment, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import styles from './countdown.module.css';

/*
 * Countdown — one of three client components on the homepage
 * (Intro, Countdown, HeroBackdrop).
 * Server passes `target` (ISO 8601 with offset or null) from lib/event.ts.
 * States: unset ("--" + EVENT TIME TBA), ticking, started (EVENT LIVE).
 * No end time is modeled.
 * `hero` hides the counting status line (hero shows digits + EVENT LIVE).
 */

interface CountdownProps {
  readonly target: string | null;
  readonly hero?: boolean;
}

function parseTime(value: string | null | undefined): number | null {
  if (typeof value !== 'string' || value.length === 0) return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : ms;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/*
 * One rolling digit. The inner span is keyed by its character, so React
 * remounts it — replaying the short vertical roll — only when that
 * character changes. Decorative for AT (the whole line is aria-hidden);
 * the sr-only sentence carries meaning.
 * `index` is the digit's global position (0–7) for the intro roll-in
 * stagger (40ms each), applied on the stable slot wrapper.
 */
function RollingDigit({
  char,
  accent,
  index,
}: {
  readonly char: string;
  readonly accent?: boolean;
  readonly index: number;
}) {
  return (
    <span
      className={styles.slot}
      style={{ '--slot-delay': `${index * 40}ms` } as CSSProperties}
    >
      <span
        key={char}
        className={`text-display ${styles.digit}${
          accent ? ` ${styles.digitAccent}` : ''
        }`}
      >
        {char}
      </span>
    </span>
  );
}

export function Countdown({ target, hero = false }: CountdownProps) {
  const [mounted, setMounted] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  // Dev-only preview: never ships a fake time to production.
  const previewRaw = process.env.NEXT_PUBLIC_COUNTDOWN_PREVIEW;
  const isDev = process.env.NODE_ENV !== 'production';
  const previewMs =
    isDev ? parseTime(previewRaw) : null;
  const targetMs = parseTime(target);
  const effectiveMs = previewMs ?? targetMs;
  const isPreview = previewMs !== null;

  // One interval per second, cleaned up on unmount.
  // Render "--" until mounted to avoid hydration mismatch.
  useEffect(() => {
    setMounted(true);
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const ready = mounted && nowMs !== null;
  const hasTarget = effectiveMs !== null;

  let days = '--';
  let hours = '--';
  let minutes = '--';
  let seconds = '--';
  let status = 'EVENT TIME TBA';
  let srText = 'Event time to be announced.';

  if (ready && hasTarget && nowMs !== null && effectiveMs !== null) {
    const diffMs = effectiveMs - nowMs;
    if (diffMs <= 0) {
      days = '00';
      hours = '00';
      minutes = '00';
      seconds = '00';
      status = 'EVENT LIVE';
      srText = 'The event is live.';
    } else {
      const totalSec = Math.floor(diffMs / 1000);
      const d = Math.floor(totalSec / 86400);
      const h = Math.floor((totalSec % 86400) / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      days = pad(d);
      hours = pad(h);
      minutes = pad(m);
      seconds = pad(s);
      status = 'EVENT STARTS 14 OCT 2026 · 1:00 PM IST';
      // Minute-precision sentence: text only changes once per minute,
      // so the live region announces at most once a minute.
      const totalMin = Math.floor(diffMs / 60000);
      const md = Math.floor(totalMin / 1440);
      const mh = Math.floor((totalMin % 1440) / 60);
      const mm = totalMin % 60;
      srText = `Event starts in ${md} days, ${mh} hours, ${mm} minutes.`;
    }
  }

  const groups = [
    { label: 'DAYS', value: days },
    { label: 'HOURS', value: hours },
    { label: 'MINUTES', value: minutes },
    { label: 'SECONDS', value: seconds, accent: true },
  ] as const;

  return (
    <div className={styles.wrap}>
      {isPreview && (
        <p className={styles.preview} role="note">
          PREVIEW
        </p>
      )}
      {/* Ticking digits are decorative for AT; the sr-only sentence carries meaning. */}
      <div className={styles.line} aria-hidden="true">
        {groups.map((group, gi) => {
          const accent = 'accent' in group && group.accent;
          return (
            <Fragment key={group.label}>
              <div className={styles.group}>
                <div className={styles.digits}>
                  {group.value.split('').map((ch, i) => (
                    <RollingDigit
                      key={i}
                      char={ch}
                      accent={accent === true}
                      index={gi * 2 + i}
                    />
                  ))}
                </div>
                <span className={`text-display-b ${styles.groupLabel}`}>
                  {group.label}
                </span>
              </div>
              {gi < groups.length - 1 && (
                <span
                  className={
                    gi === 1
                      ? `${styles.colon} ${styles.colonBreak}`
                      : styles.colon
                  }
                >
                  <span className={styles.colonGlyph}>:</span>
                </span>
              )}
            </Fragment>
          );
        })}
      </div>
      <p className={styles.srOnly} aria-live="polite">
        {srText}
      </p>
      {/* Hero shows digits + EVENT LIVE only; the counting line lives below. */}
      {(!hero || status === 'EVENT LIVE') && (
        <p className={`text-display-b ${styles.status}`}>{status}</p>
      )}
    </div>
  );
}
