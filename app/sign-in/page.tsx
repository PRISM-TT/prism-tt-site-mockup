import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeNav } from '@/components/home-nav';
import { SignInForm } from '@/components/signin-form';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Sign in · Triad Tactics: AI Game Arena',
  description:
    'Sign in to Triad Tactics: AI Game Arena. Front-end shell only — no backend connected.',
};

export default function SignInPage() {
  return (
    <>
      <HomeNav alwaysVisible />
      <div className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Triad Tactics — Sign in</p>
          <h1 className={`text-display ${styles.title}`}>Sign in</h1>
          <p className={styles.lede}>
            Sign in with the name you registered with, not your team name.
          </p>
          <p className={styles.note}>
            Verification method to be confirmed by the organizers. Nothing
            submitted here is saved or sent anywhere yet.
          </p>
        </header>
        <div className={styles.formWrap}>
          <SignInForm />
          <p className={styles.swap}>
            New here?{' '}
            <Link href="/register" className={styles.swapLink}>
              Register
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
