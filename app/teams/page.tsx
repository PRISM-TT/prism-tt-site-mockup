import type { Metadata } from 'next';
import { HomeNav } from '@/components/home-nav';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Teams · Triad Tactics: AI Game Arena',
  description:
    'Teams for Triad Tactics: AI Game Arena. Front-end shell only — no backend connected.',
};

export default function TeamsPage() {
  return (
    <>
      <HomeNav alwaysVisible />
      <div className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Triad Tactics — Teams</p>
          <h1 className={`text-display ${styles.title}`}>Teams</h1>
        </header>
        <div className={styles.body}>
          <p className={styles.empty}>
            No teams yet. Teams will appear here once registration opens.
          </p>
          <p className={styles.facts}>
            Teams have 1 to 5 participants. One team plays all three rounds.
          </p>
        </div>
      </div>
    </>
  );
}
