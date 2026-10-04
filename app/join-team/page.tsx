import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeNav } from '@/components/home-nav';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Join a team · Triad Tactics: AI Game Arena',
  description:
    'Join a team for Triad Tactics: AI Game Arena. Front-end shell only — no backend connected.',
};

export default function JoinTeamPage() {
  return (
    <>
      <HomeNav alwaysVisible />
      <div className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Triad Tactics — Join a team</p>
          <h1 className={`text-display ${styles.title}`}>Join a team</h1>
        </header>
        <div className={styles.body}>
          <p className={styles.facts}>
            Teams have 1 to 5 participants. One team plays all three rounds.
          </p>
          <p className={styles.note}>
            Team joining opens after registration. How joining works (invite
            code or request) will be confirmed by the organizers.
          </p>
          <p className={styles.links}>
            <Link href="/register" className={styles.textLink}>
              Register
            </Link>
            <Link href="/sign-in" className={styles.textLink}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
