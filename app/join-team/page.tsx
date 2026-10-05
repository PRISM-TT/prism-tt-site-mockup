import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import { JoinTeamForm } from "@/components/join-team-form/JoinTeamForm";
import { ArenaArt } from "@/components/arena-art";
import styles from "@/app/sign-in/page.module.css";

export const metadata = { title: "Join a team · Triad Tactics" };
export default async function JoinTeamPage({
  searchParams,
}: {
  searchParams: Promise<{ team?: string | string[] }>;
}) {
  const query = await searchParams;
  const team = typeof query.team === "string" ? query.team : "";
  return (
    <>
      <HomeNav />
      <main className={styles.page}>
        <div className={styles.side} data-reveal>
          <p className="eyebrow">
            <span className="status-dot" /> YOUR PEOPLE. YOUR PLAY.
          </p>
          <h1 className={`text-display ${styles.title}`}>
            BETTER
            <br />
            <span>TOGETHER.</span>
          </h1>
          <p className={styles.sideCopy}>
            One team. Three games. Twenty-four hours.
            <br />
            Find your people and build something that plays to win.
          </p>
          <div className={styles.art}>
            <ArenaArt compact />
          </div>
          <p className={styles.sideFoot}>
            UNO / ML <span>BLUFF / ML</span> CHESS / LLM
          </p>
        </div>
        <section
          data-reveal
          className={styles.panel}
          aria-labelledby="join-heading"
        >
          <Link href="/teams" className={styles.back}>
            ← Back to teams
          </Link>
          <p className="eyebrow">TEAM ACCESS</p>
          <h2 id="join-heading" className={styles.formTitle}>
            Join a team.
          </h2>
          <p className={styles.lede}>
            Enter your team name and the password shared by your teammates.
          </p>
          <JoinTeamForm initialTeam={team} />
          <div className={styles.previewNote}>
            <span>INTERFACE PREVIEW</span>
            <p>
              Team joining is not connected yet. Nothing entered here is saved
              or sent.
            </p>
          </div>
          <p className={styles.swap}>
            Have an account? <Link href="/sign-in">Sign in ↗</Link>
          </p>
        </section>
      </main>
    </>
  );
}
