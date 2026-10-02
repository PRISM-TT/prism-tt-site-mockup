import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./page.module.css";

/*
 * Minimal route placeholder for /games/[game].
 * Full game specifications will be implemented in subsequent phases.
 */

interface GameDetailPageProps {
  params: Promise<{ game: string }>;
}

const GAME_INFO: Record<
  string,
  {
    number: string;
    name: string;
    tag: string;
    summary: string;
  }
> = {
  bluff: {
    number: "01",
    name: "Bluff",
    tag: "ML MODELS ONLY",
    summary:
      "A machine-learning model plays Bluff against rival submissions. LLMs and language-model-based agents are prohibited.",
  },
  uno: {
    number: "02",
    name: "UNO",
    tag: "ML MODELS ONLY",
    summary:
      "A machine-learning model plays UNO against rival submissions. LLMs and language-model-based agents are prohibited.",
  },
  chess: {
    number: "03",
    name: "Chess",
    tag: "APPROVED LLM ONLY",
    summary:
      "A fine-tuned approved language model plays Chess. External engines, search algorithms, and rule-based move selection are prohibited.",
  },
};

export function generateStaticParams() {
  return [{ game: "bluff" }, { game: "uno" }, { game: "chess" }];
}

export async function generateMetadata({
  params,
}: GameDetailPageProps): Promise<Metadata> {
  const { game } = await params;
  const info = GAME_INFO[game];
  if (!info) return {};

  return {
    title: `${info.name} · Triad Tactics: AI Game Arena`,
    description: info.summary,
  };
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  const { game } = await params;
  const info = GAME_INFO[game];

  if (!info) {
    notFound();
  }

  return (
    <div className={styles.page}>
      <nav aria-label="Breadcrumb" className={styles.nav}>
        <Link href="/games" className={`text-display-b ${styles.backLink}`}>
          <span aria-hidden="true">←</span> Games Index
        </Link>
        <span className={`text-display-b ${styles.navMeta}`}>
          Round {info.number}
        </span>
      </nav>

      <header className={styles.header}>
        <div className={styles.titleRow}>
          <span className={`text-display ${styles.number}`} aria-hidden="true">
            {info.number}
          </span>
          <h1 className={`text-display ${styles.title}`}>{info.name}</h1>
        </div>
        <span className={styles.tag}>{info.tag}</span>
        <p className={styles.summary}>{info.summary}</p>
      </header>

      <div className={styles.notice}>
        <p className={`text-display-b ${styles.noticeHeading}`}>
          Specification in Progress
        </p>
        <p className={styles.noticeText}>
          Detailed rules, environment setup scripts, and harness repository
          links for {info.name} will be released prior to the competition
          window.
        </p>
      </div>
    </div>
  );
}
