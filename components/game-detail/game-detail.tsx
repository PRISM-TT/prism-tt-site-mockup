import styles from "./game-detail.module.css";

/*
 * GameDetail — shared editorial layout for flat game routes
 * (/bluff, /uno, /chess). Server Component, no client JS.
 * Copy is lorem-ipsum boilerplate until organizers supply real text.
 * Structure only: giant title, ruled meta strip, contest band,
 * numbered build rows, eligibility notes, prev/next flow.
 */

export interface ContestItem {
  readonly title: string;
  readonly body: string;
}

export interface BuildItem {
  readonly term: string;
  readonly body: string;
}

export interface NeighborLink {
  readonly name: string;
  readonly href: string;
}

interface GameDetailProps {
  readonly number: string;
  readonly name: string;
  readonly tag: string;
  readonly weight: string;
  readonly lede: string;
  readonly contest: readonly ContestItem[];
  readonly build: readonly BuildItem[];
  readonly disqualifiers: readonly string[];
  readonly prev: NeighborLink;
  readonly next: NeighborLink;
}

export function GameDetail({
  number,
  name,
  tag,
  weight,
  lede,
  contest,
  build,
  disqualifiers,
  prev,
  next,
}: GameDetailProps) {
  return (
    <div className={styles.page}>
      <nav aria-label="Breadcrumb" className={styles.nav}>
        <a href="/" className={`text-display-b ${styles.backLink}`}>
          <span aria-hidden="true">←</span> Triad Tactics
        </a>
        <span className={`text-display-b ${styles.navMeta}`}>
          Round {number}
        </span>
      </nav>

      <header className={styles.header}>
        <h1 className={`text-display ${styles.title}`}>{name}</h1>
        <dl className={styles.metaStrip}>
          <div className={styles.metaCell}>
            <dt className={`text-display-b ${styles.metaTerm}`}>Model</dt>
            <dd className={styles.metaTag}>
              <span className={styles.tag}>{tag}</span>
            </dd>
          </div>
          <div className={styles.metaCell}>
            <dt className={`text-display-b ${styles.metaTerm}`}>Weight</dt>
            <dd className={`text-display ${styles.metaDetail}`}>{weight}</dd>
          </div>
          <div className={styles.metaCell}>
            <dt className={`text-display-b ${styles.metaTerm}`}>Round</dt>
            <dd className={`text-display ${styles.metaDetail}`}>{number}</dd>
          </div>
        </dl>
        <p className={styles.lede}>{lede}</p>
      </header>

      <section aria-label="The contest" className={styles.contestSection}>
        <h2 className={`text-display-b ${styles.label}`}>A — The contest</h2>
        <ol className={styles.contest}>
          {contest.map((item, index) => (
            <li key={item.title} className={styles.contestItem}>
              <span
                className={`text-display ${styles.contestNo}`}
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className={`text-display ${styles.contestTitle}`}>
                {item.title}
              </h3>
              <p className={styles.contestBody}>{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="The build" className={styles.buildSection}>
        <h2 className={`text-display-b ${styles.label}`}>B — The build</h2>
        <dl className={styles.build}>
          {build.map((item, index) => (
            <div key={item.term} className={styles.buildRow}>
              <dt className={`text-display ${styles.buildNo}`} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </dt>
              <dt className={`text-display-b ${styles.buildTerm}`}>
                {item.term}
              </dt>
              <dd className={styles.buildBody}>{item.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-label="Stay eligible" className={styles.dqSection}>
        <h2 className={`text-display-b ${styles.label}`}>
          C — Stay eligible · placeholder
        </h2>
        <ul className={styles.dqList}>
          {disqualifiers.map((item, index) => (
            <li key={`${index}-${item.length}`} className={styles.dqItem}>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <footer className={styles.footer}>
        <nav aria-label="Rounds" className={styles.roundNav}>
          <a href={prev.href} className={`text-display ${styles.roundLink}`}>
            <span aria-hidden="true">← </span>
            {prev.name}
          </a>
          <a href={next.href} className={`text-display ${styles.roundLink}`}>
            {next.name}
            <span aria-hidden="true"> →</span>
          </a>
        </nav>
        <div className={styles.footerMeta}>
          <span className={`text-display-b ${styles.footerStatus}`}>
            Harness repo · TBA
          </span>
          <span className={`text-display-b ${styles.footerStatus}`}>
            I/O schema · TBA
          </span>
        </div>
        <p className={styles.footerNote}>
          Lorem ipsum dolor sit amet — organizer copy replaces this note before
          the event window. Start time, submission channel, and schemas are
          unconfirmed.
        </p>
      </footer>
    </div>
  );
}
