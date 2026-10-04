'use client';

import { useEffect, useState } from 'react';
import styles from './scroll-cue.module.css';

/*
 * ScrollCue — always-visible button at the hero's bottom edge until the
 * user scrolls past the hero, then hidden. Smooth-scrolls to the details
 * section below the hero (nav row + title live there, never in the hero).
 * A client component by necessity (scroll handler); the only one besides
 * Intro, Countdown and HeroBackdrop.
 */

export function ScrollCue({ targetId }: { targetId: string }) {
  const [shown, setShown] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pastHero = (): boolean =>
      window.scrollY > window.innerHeight * 0.5;

    const onScroll = (): void => {
      setShown(!pastHero());
    };
    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const go = (): void => {
    const el = window.document.getElementById(targetId);
    if (!el) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <button
      type="button"
      onClick={go}
      aria-label="Scroll down to event details"
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
      className={`${styles.cue} ${shown ? styles.visible : ''}`}
    >
      SCROLL{' '}
      <span aria-hidden="true" className={styles.arrow}>
        ↓
      </span>
    </button>
  );
}
