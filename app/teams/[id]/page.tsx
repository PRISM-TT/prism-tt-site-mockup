import Link from "next/link";
import { notFound } from "next/navigation";
import { HomeNav } from "@/components/home-nav";
import { rosterPreviews } from "@/lib/teams";
import styles from "../page.module.css";

export const metadata = { title: "Team members · Triad Tactics" };
export function generateStaticParams() {
  return rosterPreviews.map((team) => ({ id: team.id }));
}
export default async function TeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const team = rosterPreviews.find((team) => team.id === id);
  if (!team) notFound();
  return (
    <>
      <HomeNav />
      <main className={styles.page}>
        <Link href="/teams" className={styles.back}>
          ← Back to teams
        </Link>
        <header
          className={`${styles.profileHeader} ${styles[team.accent]}`}
          data-reveal
        >
          <span className={styles.teamEmblem} aria-hidden="true">
            {team.code}
          </span>
          <div>
            <p className="eyebrow">TEAM PROFILE / LAYOUT PREVIEW</p>
            <h1 className={styles.profileTitle}>{team.name}</h1>
            <div className={styles.profileMeta}>
              <span>
                {team.slots} member {team.slots === 1 ? "slot" : "slots"}
              </span>
              <span> / </span>
              <span>UNO · BLUFF · CHESS</span>
            </div>
          </div>
        </header>
        <div className={styles.previewNote}>
          <span className={styles.previewBadge}>PREVIEW</span>
          <p>
            These are member placeholders. Real participant names will appear
            when registration is connected.
          </p>
        </div>
        <div className={styles.profileGrid} data-stagger>
          <section className={styles.roster} aria-label="Team members">
            <div className={styles.rosterHead}>
              <span>The team members</span>
              <span>{String(team.slots).padStart(2, "0")} / 05 SLOTS</span>
            </div>
            {Array.from({ length: team.slots }, (_, i) => (
              <article className={styles.member} key={i}>
                <span className={styles.memberAvatar} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2>Participant name</h2>
                  <p>Member details will appear here</p>
                </div>
                <span className={styles.memberSlot}>PLACEHOLDER</span>
              </article>
            ))}
          </section>
          <aside className={styles.profileAside}>
            <p className="eyebrow">
              <span className="status-dot" /> ONE TEAM. THREE ARENAS.
            </p>
            <h2>
              Build together.
              <br />
              Compete together.
            </h2>
            <p>
              Teams have 1–5 participants and take part in all three games. Get
              the team password from your teammates to join.
            </p>
            <div className={styles.profileGames}>
              <span>UNO / ML</span>
              <span>BLUFF / ML</span>
              <span>CHESS / LLM</span>
            </div>
            <Link
              href={`/join-team?team=${encodeURIComponent(team.name)}`}
              className="button button-primary"
            >
              Join this team <span aria-hidden="true">↗</span>
            </Link>
          </aside>
        </div>
      </main>
    </>
  );
}
