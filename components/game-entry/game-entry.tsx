import Link from "next/link";
import styles from "./game-entry.module.css";

/*
 * GameEntry — Reusable editorial index entry for Triad Tactics competition games.
 *
 * Server Component (no client state or browser APIs required).
 * Not a card: renders as a ruled editorial row using PRISM typography and tokens.
 */

export interface GameMetadataItem {
  readonly label: string;
  readonly value: string;
}

export interface GameEntryProps {
  readonly number: string;
  readonly title: string;
  readonly tag: string;
  readonly description: string;
  readonly metadata: readonly GameMetadataItem[];
  readonly href: string;
}

export function GameEntry({
  number,
  title,
  tag,
  description,
  metadata,
  href,
}: GameEntryProps) {
  return (
    <li className={styles.item}>
      <Link
        href={href}
        className={styles.link}
        aria-label={`${number} ${title}: View game details`}
      >
        <div className={styles.numberCol}>
          <span className={`text-display ${styles.number}`} aria-hidden="true">
            {number}
          </span>
        </div>

        <div className={styles.infoCol}>
          <div className={styles.headerRow}>
            <h2 className={`text-display ${styles.title}`}>{title}</h2>
            <span className={styles.tag}>{tag}</span>
          </div>

          <p className={styles.description}>{description}</p>

          <dl className={styles.metadataList}>
            {metadata.map((item) => (
              <div key={item.label} className={styles.metadataItem}>
                <dt className={`text-display-b ${styles.metadataLabel}`}>
                  {item.label}
                </dt>
                <dd className={styles.metadataValue}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={styles.actionCol}>
          <span className={`text-display ${styles.action}`}>
            View game{" "}
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </span>
        </div>
      </Link>
    </li>
  );
}
