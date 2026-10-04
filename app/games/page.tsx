import type { Metadata } from "next";
import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import styles from "./page.module.css";

/*
 * Games — public round list for the /games route.
 * Summary only; full rules live on /bluff, /uno, /chess.
 * Every fact below is either a verbatim label from the corresponding
 * detail page (number, name, tag, weight) or a FACT from
 * docs/EVENT-SPEC.md (§2, §5, §6, §7, §8, §9). Nothing invented:
 * dates, prizes, schemas, and the Chess approved-model list are
 * unconfirmed and shown as TBA or omitted.
 */

export const metadata: Metadata = {
  title: "Games · Triad Tactics: AI Game Arena",
  description:
    "The three rounds of Triad Tactics: AI Game Arena — Bluff, UNO, and Chess. Summaries with links to each round's detail page.",
};

export default function GamesPage() {
  return (
    <>
      <HomeNav alwaysVisible />
      <div className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Triad Tactics — Games</p>
          <h1 className={`text-display ${styles.title}`}>Games</h1>
          <p className={styles.lede}>
            Three rounds, one team across all three. Teams submit a model per
            round; models compete against each other under the organizers&apos;
            standardized evaluation harness.
          </p>
        </header>

        <ol className={styles.list}>
          <li className={styles.item}>
            <Link
              href="/bluff"
              aria-label="Bluff — game detail"
              className={styles.rowLink}
            >
              <span className={styles.rowTop}>
                <h2 id="games-bluff" className={`text-display ${styles.name}`}>
                  Bluff
                  <span className={styles.rowArrow} aria-hidden="true">
                    →
                  </span>
                </h2>
                <span className={`text-display-b ${styles.badge}`}>
                  ML MODELS ONLY
                </span>
              </span>
              <p className={styles.summary}>
                A machine-learning model plays Bluff against other submitted
                models. LLMs and language-model-based agents are not
                permitted.
              </p>
            </Link>
          </li>

          <li className={styles.item}>
            <Link
              href="/uno"
              aria-label="UNO — game detail"
              className={styles.rowLink}
            >
              <span className={styles.rowTop}>
                <h2 id="games-uno" className={`text-display ${styles.name}`}>
                  UNO
                  <span className={styles.rowArrow} aria-hidden="true">
                    →
                  </span>
                </h2>
                <span className={`text-display-b ${styles.badge}`}>
                  ML MODELS ONLY
                </span>
              </span>
              <p className={styles.summary}>
                A machine-learning model plays UNO against other submitted
                models. LLMs and language-model-based agents are not
                permitted.
              </p>
            </Link>
          </li>

          <li className={styles.item}>
            <Link
              href="/chess"
              aria-label="Chess — game detail"
              className={styles.rowLink}
            >
              <span className={styles.rowTop}>
                <h2 id="games-chess" className={`text-display ${styles.name}`}>
                  Chess
                  <span className={styles.rowArrow} aria-hidden="true">
                    →
                  </span>
                </h2>
                <span className={`text-display-b ${styles.badge}`}>
                  APPROVED LLM ONLY
                </span>
              </span>
              <p className={styles.summary}>
                A fine-tuned language model on the organizer-approved list
                (list TBA) plays Chess against other teams&apos; models; the
                system must rely on the fine-tuned model for move
                generation.
              </p>
            </Link>
          </li>
        </ol>
      </div>
    </>
  );
}
