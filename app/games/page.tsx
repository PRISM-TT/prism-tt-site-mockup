import type { Metadata } from "next";
import Link from "next/link";
import { GameEntry } from "@/components/game-entry";
import styles from "./page.module.css";

/*
 * Games index page — Triad Tactics: AI Game Arena.
 * Server Component: zero client JS overhead.
 * Content sourced directly from docs/EVENT-SPEC.md and official rulebook.
 */

export const metadata: Metadata = {
  title: "Games · Triad Tactics: AI Game Arena",
  description:
    "The three competition rounds of Triad Tactics: Bluff, UNO, and Chess. Rules, model constraints, and evaluation details.",
};

const GAMES = [
  {
    number: "01",
    title: "Bluff",
    tag: "ML MODELS ONLY",
    description:
      "Participants develop a machine-learning model to play Bluff against rival submissions under the official evaluation harness. LLMs and language-model-based agents are strictly prohibited.",
    metadata: [
      {
        label: "Model class",
        value: "Machine learning only (No LLMs)",
      },
      {
        label: "Evaluation",
        value: "Official harness · Dockerfile (uv setup)",
      },
      {
        label: "Scoring weight",
        value: "25% (Proposed aggregate)",
      },
    ],
    href: "/games/bluff",
  },
  {
    number: "02",
    title: "UNO",
    tag: "ML MODELS ONLY",
    description:
      "Participants develop a machine-learning model to play UNO against other teams' models under the official evaluation harness. LLMs and language-model-based agents are strictly prohibited.",
    metadata: [
      {
        label: "Model class",
        value: "Machine learning only (No LLMs)",
      },
      {
        label: "Evaluation",
        value: "Official harness · Dockerfile (uv setup)",
      },
      {
        label: "Scoring weight",
        value: "25% (Proposed aggregate)",
      },
    ],
    href: "/games/uno",
  },
  {
    number: "03",
    title: "Chess",
    tag: "APPROVED LLM ONLY",
    description:
      "Participants fine-tune an organizer-approved language model to play Chess. The system must rely on the fine-tuned LLM for move generation. External chess engines, search algorithms, and rule-based move selectors are strictly prohibited.",
    metadata: [
      {
        label: "Model class",
        value: "Approved LLMs only (List TBA)",
      },
      {
        label: "Evaluation",
        value: "Tournament-style bracket",
      },
      {
        label: "Scoring weight",
        value: "50% (Proposed aggregate)",
      },
    ],
    href: "/games/chess",
  },
] as const;

export default function GamesPage() {
  return (
    <div className={styles.page}>
      {/* Top navigation */}
      <nav aria-label="Breadcrumb" className={styles.nav}>
        <Link href="/" className={`text-display-b ${styles.backLink}`}>
          <span aria-hidden="true">←</span> Triad Tactics
        </Link>
        <span className={`text-display-b ${styles.navMeta}`}>
          TechTatva 2026 · Chroma
        </span>
      </nav>

      {/* Page Header */}
      <header className={styles.header}>
        <p className={`text-display-b ${styles.eyebrow}`}>Competition Index</p>
        <h1 className={`text-display ${styles.title}`}>Games</h1>
        <p className={styles.lede}>
          Three distinct AI benchmarks spanning classical game theory and modern
          language models. Each round requires a purpose-built system evaluated
          under an automated harness.
        </p>
      </header>

      {/* Editorial Game List — no cards, structured via rules & typography */}
      <section aria-label="Game entries" className={styles.listSection}>
        <ol className={styles.list}>
          {GAMES.map((game) => (
            <GameEntry
              key={game.number}
              number={game.number}
              title={game.title}
              tag={game.tag}
              description={game.description}
              metadata={game.metadata}
              href={game.href}
            />
          ))}
        </ol>
      </section>

      {/* Ruled footer with event reminders */}
      <footer className={styles.footer}>
        <div className={styles.footerMeta}>
          <span className={`text-display-b ${styles.footerStatus}`}>
            24-Hour Arena · Single Submission Per Game
          </span>
          <span className={`text-display-b ${styles.footerTba}`}>
            Event Time TBA
          </span>
        </div>
        <p className={styles.footerNote}>
          All submissions must run within the official Docker evaluation
          environment and conform to organizer API specifications. Full harnesses
          and repository templates will be released prior to the event window.
        </p>
      </footer>
    </div>
  );
}
