import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import { ReverseSymbol } from "@/components/reverse-symbol";
import { games, type GameId } from "@/lib/games";
import styles from "./game-detail.module.css";

export function GameDetail({ gameId }: { gameId: GameId }) {
  const game = games[gameId];
  const next = games[game.next];
  return (
    <>
      <HomeNav />
      <main className={`${styles.page} ${styles[game.accent]}`}>
        <Link href="/#games" className={styles.back}>
          ← All three games
        </Link>
        <header className={styles.header} data-stagger>
          <div>
            <p className="eyebrow">
              <span className={styles.statusDot} /> THE ARENA / {game.code}
            </p>
            <h1 className={`text-display ${styles.title}`}>{game.name}</h1>
            <h2>{game.tagline}</h2>
            <p className={styles.description}>{game.description}</p>
            <Link href="/join-team" className="button button-primary">
              Join a team <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className={styles.symbol} aria-hidden="true">
            {gameId === "uno" ? <ReverseSymbol /> : game.symbol}
          </div>
        </header>
        <div className={styles.meta}>
          <span>{game.mode.toUpperCase()}</span>
          <span>24-HOUR BUILD WINDOW</span>
          <span>MODEL VS MODEL</span>
        </div>
        <section
          data-reveal
          className={styles.rules}
          aria-labelledby="rules-title"
        >
          <div>
            <p className="eyebrow">BEFORE YOU BUILD</p>
            <h2 id="rules-title">
              Know your
              <br />
              <span>playing field.</span>
            </h2>
            <p>
              Build, test, and iterate within the event window. One final
              submission per game, per team.
            </p>
          </div>
          <div>
            {game.rules.map(([title, body]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>
        <section className={styles.note} data-reveal>
          <p className="eyebrow">DEVELOPER RESOURCES</p>
          <h2>Your build starts here.</h2>
          <p>
            The official game repository, evaluation setup, and input/output
            specifications will be shared by the organizers. Prepare a
            reproducible submission with a Dockerfile.
          </p>
          <span>Resources coming soon</span>
        </section>
        <nav className={styles.next} aria-label="Game navigation">
          <Link href="/#games">← Back to the arena</Link>
          <Link href={`/${game.next}`}>
            Explore {next.name} <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </main>
    </>
  );
}
