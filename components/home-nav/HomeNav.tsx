'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './home-nav.module.css';

/*
 * HomeNav — fixed top row for the homepage only. Out of flow (adds no
 * height between the hero and the marquee), hidden on the first screen,
 * fades in once scrolled past about half the viewport height (same
 * threshold as the HeroBackdrop dim). Solid black, thin bottom border,
 * square corners. Client component by necessity (scroll reveal only).
 */

export function HomeNav({ alwaysVisible = false }: { alwaysVisible?: boolean }) {
  const [shown, setShown] = useState(alwaysVisible);
  const pathname = usePathname();

  useEffect(() => {
    if (alwaysVisible) {
      setShown(true);
      return;
    }
    if (typeof window === 'undefined') return;
    const pastHalfHero = (): boolean =>
      window.scrollY > window.innerHeight * 0.5;
    const onScroll = (): void => {
      setShown(pastHalfHero());
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [alwaysVisible]);

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>): void => {
    // next/link to "/" may not scroll when already on "/".
    if (pathname === '/') {
      e.preventDefault();
      if (typeof window === 'undefined') return;
      const reduce = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Primary"
      aria-hidden={!shown}
      className={`${styles.bar} ${shown ? styles.visible : ''}`}
    >
      <Link
        href="#top"
        tabIndex={shown ? undefined : -1}
        className={`text-display-b ${styles.wordmark}`}
      >
        TRIAD&nbsp;TACTICS
      </Link>
      <div className={styles.links}>
        <Link
          href="/"
          onClick={handleHomeClick}
          tabIndex={shown ? undefined : -1}
          className={`text-display ${styles.link}`}
        >
          Home
        </Link>
        <Link
          href="/games"
          tabIndex={shown ? undefined : -1}
          className={`text-display ${styles.link}`}
        >
          Games
        </Link>
        <Link
          href="/teams"
          tabIndex={shown ? undefined : -1}
          className={`text-display ${styles.link}`}
        >
          Teams
        </Link>
        <Link
          href="/register"
          tabIndex={shown ? undefined : -1}
          className={`text-display-b ${styles.register}`}
        >
          Register
        </Link>
        <Link
          href="/sign-in"
          tabIndex={shown ? undefined : -1}
          className={`text-display ${styles.link}`}
        >
          Sign in
        </Link>
        <Link
          href="/join-team"
          tabIndex={shown ? undefined : -1}
          className={`text-display-b ${styles.join}`}
        >
          Join teams
        </Link>
      </div>
    </nav>
  );
}
