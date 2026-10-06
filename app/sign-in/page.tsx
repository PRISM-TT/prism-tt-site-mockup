import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import { SignInForm } from "@/components/signin-form";
import { ArenaArt } from "@/components/arena-art";
import styles from "./page.module.css";

export const metadata = { title: "Sign in · Triad Tactics" };
export default function SignInPage() {
  return (
    <>
      <HomeNav />
      <main className={styles.page}>
        <div className={styles.side} data-reveal>
          <p className="eyebrow">
            <span className="status-dot" /> BACK TO THE ARENA
          </p>
          <h1 className={`text-display ${styles.title}`}>
            YOUR CODE.
            <br />
            <span>ITS MOVE.</span>
          </h1>
          <p className={styles.sideCopy}>
            The next contender starts with you.
            <br />
            Three games. One team. Every move matters.
          </p>
          <div className={styles.art}>
            <ArenaArt compact />
          </div>
          <p className={styles.sideFoot}>
            14 OCT 2026 <span>13:00 IST</span> 24 HOURS
          </p>
        </div>
        <section
          data-reveal
          className={styles.panel}
          aria-labelledby="signin-heading"
        >
          <Link href="/" className={styles.back}>
            ← Back to the arena
          </Link>
          <p className="eyebrow">PARTICIPANT ACCESS</p>
          <h2 id="signin-heading" className={styles.formTitle}>
            Welcome back.
          </h2>
          <p className={styles.lede}>
            Sign in with your Techfest registration number and password.
          </p>
          <SignInForm />
          <div className={styles.previewNote}>
            <span>PARTICIPANT ACCOUNTS</span>
            <p>
              Activate your imported Techfest account before your first sign-in.
              Email verification is unavailable until delivery is configured.
            </p>
          </div>
          <p className={styles.swap}>
            Looking for your team? <Link href="/teams">Browse teams ↗</Link>
          </p>
        </section>
      </main>
    </>
  );
}
