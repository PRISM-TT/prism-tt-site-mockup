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
            Sign in with your registered name to get back to your team.
          </p>
          <SignInForm />
          <div className={styles.previewNote}>
            <span>INTERFACE PREVIEW</span>
            <p>
              Sign-in is not connected yet. Verification will be available when
              participant access opens.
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
