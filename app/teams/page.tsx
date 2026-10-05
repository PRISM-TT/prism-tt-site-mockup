import type { Metadata } from "next";
import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import { TeamDirectory } from "@/components/team-directory/TeamDirectory";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Teams · Triad Tactics" };
export default function TeamsPage() {
  return (
    <>
      <HomeNav />
      <main className={styles.page}>
        <header className={styles.header} data-reveal>
          <div>
            <p className="eyebrow">
              <span className="status-dot" /> THE PEOPLE BEHIND THE MODELS
            </p>
            <h1 className={`text-display ${styles.title}`}>
              THE TEAMS<span>.</span>
            </h1>
            <p className={styles.lede}>
              Different minds. One shared mission.
              <br />
              Find your team and see who&apos;s building the next contender.
            </p>
          </div>
          <Link href="/join-team" className="button button-primary">
            Join a team <span aria-hidden="true">↗</span>
          </Link>
        </header>
        <TeamDirectory />
        <div className={styles.bottomNote}>
          <span>1–5 PARTICIPANTS PER TEAM</span>
          <span>ONE TEAM. ALL THREE GAMES.</span>
          <Link href="/#games">Explore the games ↗</Link>
        </div>
      </main>
      <footer className="site-footer">
        <Link href="/" className="footer-brand">
          TRIAD TACTICS<span>BY Chroma</span>
        </Link>
        <span>TECHTATVA 2026 · AI GAME ARENA</span>
        <Link href="/join-team">Join a team ↗</Link>
      </footer>
    </>
  );
}
