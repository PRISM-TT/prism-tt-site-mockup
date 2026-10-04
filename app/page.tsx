import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { Intro } from "@/components/intro";
import { Navbar } from "@/components/navbar";
import { ScrollCue } from "@/components/scroll-cue";
import { EVENT_START } from "@/lib/event";
import styles from "./page.module.css";

/*
 * Triad Tactics homepage — Server Component shell; Intro, Countdown and
 * HeroBackdrop are the only client components.
 * Content facts: docs/EVENT-SPEC.md + official rulebook.
 * Hero shows only the countdown; nav, title and event details follow
 * below it in normal page flow.
 */

const ROUNDS = [
  {
    name: "Bluff",
    tag: "ML",
    href: "/games/bluff",
  },
  {
    name: "Uno",
    tag: "ML",
    href: "/games/uno",
  },
  {
    name: "Chess",
    tag: "APPROVED LLM",
    href: "/games/chess",
  },
] as const;

const FORMAT_FACTS = [
  {
    term: "Team size",
    detail: "1–5 participants. One team spans all three rounds.",
  },
  {
    term: "Time window",
    detail:
      "A 24-hour development and testing period covering development, iteration, and submission preparation for all rounds.",
  },
  {
    term: "Submissions",
    detail:
      "One final submission per game. A live testing system gives performance feedback for iterative tuning during the event.",
  },
  {
    term: "Evaluation",
    detail:
      "Official evaluation harness plus Dockerfile. Submissions must accept the organizer APIs and return the defined output format.",
  },
  {
    term: "Scoring",
    detail:
      "Weighted aggregate across the three rounds. The proposed weighting is 25% Bluff, 25% UNO, 50% Chess — final weighting subject to organizer confirmation.",
  },
] as const;

/*
 * Event date line derived from lib/event.ts (Asia/Kolkata), e.g.
 * "14 OCT 2026 · 1:00 PM IST". Null when the start is unconfirmed.
 * Asia/Kolkata has no daylight saving, so IST holds year-round.
 */
function formatEventDate(iso: string | null): string | null {
  if (iso === null) return null;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  const d = new Date(ms);
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  })
    .format(d)
    .toUpperCase()
    .replace(/,/g, "");
  const clock = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  })
    .format(d)
    .toUpperCase();
  return `${date} · ${clock} IST`;
}

export default function Home() {
  const dateLine = formatEventDate(EVENT_START) ?? "EVENT TIME TBA";
  return (
    <div className={styles.page}>
      {/* One-time intro overlay, then the fixed full-window canvas. */}
      <Intro />
      <HeroBackdrop />
      {/* Hero — countdown only, centred over the backdrop. */}
      <header className={styles.intro}>
        <div className={styles.introBody}>
          <div className={styles.introContent}>
            <Countdown target={EVENT_START} hero />
          </div>
        </div>
        <ScrollCue targetId="event-info" />
      </header>

      {/* Sticky nav row below the hero. */}
      <div className={styles.stickyNav}>
        <Navbar variant="sticky" />
      </div>

      {/* Event identity: the page's single h1 plus the derived date. */}
      <section id="event-info" aria-label="Event info" className={styles.infoBlock}>
        <p className={`text-display-b ${styles.eyebrow}`}>
          PRISM · TECHTATVA 2026 · CHROMA
        </p>
        <h1 className={`text-display ${styles.title}`}>
          TRIAD TACTICS
          <span className={styles.titleAccent}>AI GAME ARENA</span>
        </h1>
        <p className={`text-display-b ${styles.eventDate}`}>{dateLine}</p>
      </section>

      {/* The three rounds — dominant full-width band */}
      <section aria-labelledby="rounds" className={styles.roundsSection}>
        <h2 id="rounds" className={`text-display-b ${styles.label}`}>
          Three rounds
        </h2>
        <ol className={styles.rounds}>
          {ROUNDS.map((round) => (
            <li key={round.name} className={styles.round}>
              <Link
                href={round.href}
                className={styles.roundLink}
                aria-label={`${round.name}: View round details`}
              >
                <h3 className={`text-display ${styles.roundName}`}>
                  {round.name}
                  <span className={styles.roundArrow} aria-hidden="true">
                    →
                  </span>
                </h3>
                <span className={styles.roundBadge}>{round.tag}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Competition format — asymmetric label + facts */}
      <section aria-labelledby="format" className={styles.formatSection}>
        <h2 id="format" className={`text-display-b ${styles.label}`}>
          Competition format
        </h2>
        <dl className={styles.facts}>
          {FORMAT_FACTS.map((fact) => (
            <div key={fact.term} className={styles.fact}>
              <dt className={`text-display-b ${styles.factTerm}`}>
                {fact.term}
              </dt>
              <dd className={styles.factDetail}>{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Close — entry points plus the unresolved-state notes */}
      <footer className={styles.close}>
        <nav aria-label="Event sections" className={styles.entrypoints}>
        <a href="#rounds" className={`text-display ${styles.entryLink}`}>
          Rounds
        </a>
        <a href="#format" className={`text-display ${styles.entryLink}`}>
          Format
        </a>
        <span className={`text-display-b ${styles.entryMuted}`}>
          Registration · TBA
        </span>
        </nav>
        <p className={styles.closeNote}>
          Start time, submission window, and timezone are unconfirmed. Dates
          will be announced by the organizers.
        </p>
      </footer>
    </div>
  );
}
