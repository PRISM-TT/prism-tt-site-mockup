import Link from "next/link";
import styles from "./page.module.css";

/*
 * Triad Tactics homepage — Server Component, no client JS.
 * Content facts: docs/EVENT-SPEC.md + official rulebook.
 * Full-viewport editorial composition in the PRISM visual language
 * (tokens and restraint only — not a recreation of the PRISM homepage).
 */

const ROUNDS = [
  {
    no: "01",
    name: "Bluff",
    tag: "ML MODELS ONLY",
    description:
      "A machine-learning model plays Bluff against other submitted models. LLMs and language-model agents are not permitted.",
    href: "/games/bluff",
  },
  {
    no: "02",
    name: "Uno",
    tag: "ML MODELS ONLY",
    description:
      "A machine-learning model plays UNO against other submitted models. LLMs and language-model agents are not permitted.",
    href: "/games/uno",
  },
  {
    no: "03",
    name: "Chess",
    tag: "APPROVED LLM ONLY",
    description:
      "A fine-tuned approved language model plays Chess against other teams' models. Engines, search algorithms, and rule-based move selection are prohibited.",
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

export default function Home() {
  return (
    <div className={styles.page}>
      {/* Hero — event identity band. Solid black; no backdrop decoration. */}
      <header className={styles.hero}>
        <p className={`text-display-b ${styles.eyebrow}`}>
          PRISM · TECHTATVA 2026 · CHROMA
        </p>
        <h1 className={`text-display ${styles.title}`}>
          TRIAD TACTICS
          <span className={styles.titleAccent}>AI GAME ARENA</span>
        </h1>
        <p className={styles.lede}>
          A three-round AI competition. Teams build machine-learning models
          and fine-tuned language models that compete under a standardized
          evaluation harness.
        </p>
        <dl className={styles.heroMeta}>
          <div className={styles.heroMetaCell}>
            <dt className={`text-display-b ${styles.heroMetaTerm}`}>
              Rounds
            </dt>
            <dd className={`text-display ${styles.heroMetaDetail}`}>
              Bluff · Uno · Chess
            </dd>
          </div>
          <div className={styles.heroMetaCell}>
            <dt className={`text-display-b ${styles.heroMetaTerm}`}>
              Team size
            </dt>
            <dd className={`text-display ${styles.heroMetaDetail}`}>1–5</dd>
          </div>
          <div className={styles.heroMetaCell}>
            <dt className={`text-display-b ${styles.heroMetaTerm}`}>
              Window
            </dt>
            <dd className={`text-display ${styles.heroMetaDetail}`}>
              24 HOURS
            </dd>
          </div>
          {/* Event status as metadata — intentional, not orphaned.
              Future server-authoritative timer integrates here: populate
              data-event-start / data-event-end with ISO timestamps from the
              server and replace the TBA line with the countdown client
              component. No client clock, no invented dates. */}
          <div className={styles.heroMetaCell}>
            <dt className={`text-display-b ${styles.heroMetaTerm}`}>
              Status
            </dt>
            <dd
              className={`text-display-b ${styles.heroMetaTba}`}
              data-timer-state="tba"
              data-event-start=""
              data-event-end=""
            >
              EVENT TIME TBA
            </dd>
          </div>
        </dl>
      </header>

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
                aria-label={`${round.no} ${round.name}: View round details`}
              >
                <span
                  className={`text-display ${styles.roundNo}`}
                  aria-hidden="true"
                >
                  {round.no}
                </span>
                <h3 className={`text-display ${styles.roundName}`}>
                  {round.name}
                  <span className={styles.roundArrow} aria-hidden="true">
                    →
                  </span>
                </h3>
                <span className={styles.tag}>{round.tag}</span>
                <p className={styles.roundDesc}>{round.description}</p>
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
