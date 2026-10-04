import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeNav } from '@/components/home-nav';
import { RegisterForm } from '@/components/register-form';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Register · Triad Tactics: AI Game Arena',
  description:
    'Register for Triad Tactics: AI Game Arena. Front-end shell only — no backend connected.',
};

export default function RegisterPage() {
  return (
    <>
      <HomeNav alwaysVisible />
      <div className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Triad Tactics — Register</p>
          <h1 className={`text-display ${styles.title}`}>Register</h1>
          <p className={styles.note}>
            Fields are provisional until the organizers confirm them. Nothing
            submitted here is saved or sent anywhere yet.
          </p>
        </header>
        <div className={styles.formWrap}>
          <RegisterForm />
          <p className={styles.swap}>
            Already registered?{' '}
            <Link
              href="/sign-in"
              className={styles.swapLink}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
