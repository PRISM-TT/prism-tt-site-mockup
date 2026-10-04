import Link from 'next/link';
import styles from './navbar.module.css';

/*
 * Navbar — Server Component, no client JS.
 * Wordmark left, links + disabled Register control as one right-aligned
 * group (existing routes/sections only). Thin border, square corners.
 * Default `bar` is the boxed container. `sticky` is the below-hero row:
 * solid black, thin bottom border, made sticky by its page wrapper.
 */

export function Navbar({ variant = 'bar' }: { variant?: 'bar' | 'sticky' }) {
  return (
    <nav
      aria-label="Primary"
      className={variant === 'sticky' ? styles.sticky : styles.bar}
    >
      <Link href="/" className={`text-display ${styles.wordmark}`}>
        TRIAD&nbsp;TACTICS
      </Link>
      <div className={styles.links}>
        <Link href="/" className={`text-display ${styles.link}`}>
          Home
        </Link>
        <Link href="/games" className={`text-display ${styles.link}`}>
          Games
        </Link>
        <Link href="/#format" className={`text-display ${styles.link}`}>
          Format
        </Link>
      </div>
      <button type="button" disabled className={`text-display-b ${styles.register}`}>
        Registration · TBA
      </button>
    </nav>
  );
}
