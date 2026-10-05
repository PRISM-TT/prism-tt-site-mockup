'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './intro.module.css';

/*
 * Intro — one-time first-load overlay (approved exception, see AGENTS.md).
 * Black full-window overlay: "Chroma PRESENTS" + "TRIAD TACTICS" fade in,
 * hold, fade out, then ONE solid white flash (black removed at the peak
 * so the swap is hidden) and a "tt:intro-burst" event for the backdrop.
 * Once per browser session (sessionStorage, written at finish/skip only);
 * ?intro=1 forces a replay. Skipped under prefers-reduced-motion and by
 * click / Escape / Space / Enter. Scroll locked only while running.
 */

const SESSION_KEY = 'tt:intro-done';
const FADE_IN_MS = 250;
const HOLD_MS = 1000;
const FADE_OUT_MS = 150;
const FLASH_UP_MS = 80;
const FLASH_DOWN_MS = 350;
const TEXT_OUT_AT = FADE_IN_MS + HOLD_MS;
const FLASH_AT = TEXT_OUT_AT + FADE_OUT_MS;
const PEAK_AT = FLASH_AT + FLASH_UP_MS;
const FINISH_AT = PEAK_AT + FLASH_DOWN_MS + 60;

export function Intro() {
  const [gone, setGone] = useState(false);
  const [textOn, setTextOn] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [blackOn, setBlackOn] = useState(true);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const doc = window.document.documentElement;
    const prevOverflow = doc.style.overflow;
    let finished = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number): void => {
      timers.push(window.setTimeout(fn, ms));
    };

    const finish = (): void => {
      if (finished) return;
      finished = true;
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        /* private mode — intro simply replays next visit */
      }
      doc.dataset.intro = 'done';
      doc.style.overflow = prevOverflow;
      setGone(true);
    };

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      seen = false;
    }
    const force =
      new URLSearchParams(window.location.search).get('intro') === '1';
    const reduced = window
      .matchMedia('(prefers-reduced-motion: reduce)')
      .matches;

    if ((seen && !force) || reduced) {
      finish();
      return () => {
        doc.style.overflow = prevOverflow;
      };
    }

    doc.dataset.intro = 'running';
    doc.style.overflow = 'hidden';
    const raf = window.requestAnimationFrame(() => setTextOn(true));
    later(() => setTextOn(false), TEXT_OUT_AT);
    later(() => setFlashOn(true), FLASH_AT);
    later(() => {
      setBlackOn(false);
      window.dispatchEvent(new CustomEvent('tt:intro-burst'));
    }, PEAK_AT);
    later(finish, FINISH_AT);

    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        finish();
      }
    };
    const onClick = (): void => {
      finish();
    };
    window.addEventListener('keydown', onKey);
    overlayRef.current?.addEventListener('click', onClick);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      overlayRef.current?.removeEventListener('click', onClick);
      doc.style.overflow = prevOverflow;
    };
  }, []);

  if (gone) return null;

  return (
    <>
      {/* Without JS the overlay must never block the page. */}
      <noscript>
        <style>{'.tt-intro-root{display:none!important}'}</style>
      </noscript>
      {blackOn && (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className={`tt-intro-root ${styles.overlay}`}
        >
          <p
            className={`${styles.kicker} ${textOn ? styles.on : ''}`}
          >
            Chroma PRESENTS
          </p>
          <p
            className={`text-display ${styles.wordmark} ${textOn ? styles.on : ''}`}
          >
            TRIAD TACTICS
          </p>
        </div>
      )}
      {flashOn && (
        <div aria-hidden="true" className={`tt-intro-root ${styles.flash}`} />
      )}
    </>
  );
}
