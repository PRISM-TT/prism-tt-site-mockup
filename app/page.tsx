import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import { Countdown } from "@/components/countdown";
import { TimerStage } from "@/components/timer-stage/TimerStage";
import { ArenaArt } from "@/components/arena-art";
import styles from "./page.module.css";

const games = [
  {
    name: "UNO",
    type: "Machine learning",
    code: "ML",
    href: "/uno",
    icon: "+4",
    className: styles.uno,
    copy: "Read the hand. Learn the play. Build a model that knows when to change the game.",
  },
  {
    name: "Bluff",
    type: "Machine learning",
    code: "ML",
    href: "/bluff",
    icon: "♠",
    className: styles.bluff,
    copy: "Trust is a weakness. Train your model to see through the table — and keep its own secrets.",
  },
  {
    name: "Chess",
    type: "Large language models",
    code: "LLM",
    href: "/chess",
    icon: "♞",
    className: styles.chess,
    copy: "A language model. Sixty-four squares. Make every generated move count.",
  },
];

export default function Home() {
  return (
    <>
      <TimerStage />
      <div className={styles.content}>
        <HomeNav sticky />
        <main id="arena" className={styles.main}>
          <section className={styles.hero} aria-labelledby="event-title">
            <div className={styles.heroCopy} data-reveal>
              <p className="eyebrow">
                <span className="status-dot" /> PRISM PRESENTS{" "}
                <span className={styles.eyebrowDivider}>/</span> TECHTATVA 2026
              </p>
              <h1 id="event-title" className={`text-display ${styles.title}`}>
                TRIAD
                <br />
                <span>
                  TACTICS<span className={styles.titleDot}>.</span>
                </span>
              </h1>
              <p className={styles.tagline}>
                Your code. <span>Its move.</span>
              </p>
              <p className={styles.description}>
                Three games. Twenty-four hours. Build your own models and
                harnesses, then let them battle against the competition.
              </p>
              <div className={styles.actions}>
                <Link href="/join-team" className="button button-primary">
                  Join a team <span aria-hidden="true">↗</span>
                </Link>
                <Link href="#games" className={styles.textAction}>
                  Explore the games <span aria-hidden="true">↓</span>
                </Link>
              </div>
              <p className={styles.heroNote}>
                <span>ML × LLM</span> BUILT BY YOU. PLAYED BY YOUR MODELS.
              </p>
            </div>
            <div className={styles.visual} data-arena-reveal>
              <ArenaArt />
              <div className={styles.artCaption}>
                <span className="status-dot" /> THREE GAMES. ONE ARENA.
                <span className={styles.artCaptionRight}>[ TT_26 ]</span>
              </div>
            </div>
          </section>
          <section
            data-reveal
            className={styles.eventBar}
            aria-label="Event schedule"
          >
            <Countdown />
            <div className={styles.schedule}>
              <span className="eyebrow">START / IST</span>
              <p>
                14 OCT <span>2026</span>
              </p>
              <span className={styles.scheduleTime}>13:00 — 1:00 PM</span>
            </div>
            <div className={styles.duration}>
              <span className="eyebrow">THE BUILD WINDOW</span>
              <p>
                24<span>HOURS</span>
              </p>
              <span className={styles.scheduleTime}>
                Until Oct 15, 1:00 pm IST
              </span>
            </div>
          </section>
          <section
            id="games"
            className={styles.games}
            aria-labelledby="games-heading"
          >
            <div className={styles.sectionHeading} data-reveal>
              <div>
                <p className="eyebrow">CHOOSE YOUR BATTLEGROUND</p>
                <h2 id="games-heading">
                  Three games. <span>No human moves.</span>
                </h2>
              </div>
              <p>
                You build the intelligence.
                <br />
                Your models do the playing.
              </p>
            </div>
            <div className={styles.gameGrid} data-stagger>
              {games.map((game) => (
                <Link
                  href={game.href}
                  key={game.name}
                  className={`${styles.gameCard} ${game.className}`}
                >
                  <div className={styles.gameTop}>
                    <span className={styles.gameType}>{game.type}</span>
                    <span className={styles.gameCode}>{game.code}</span>
                  </div>
                  <div className={styles.gameSymbol} aria-hidden="true">
                    {game.icon}
                  </div>
                  <div className={styles.gameName}>
                    <h3 className="text-display">{game.name}</h3>
                    <span aria-hidden="true">↗</span>
                  </div>
                  <p>{game.copy}</p>
                  <span className={styles.gameBottom}>
                    Explore the arena <span aria-hidden="true">→</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
          <section
            className={styles.buildSection}
            aria-labelledby="build-heading"
          >
            <div className={styles.buildIntro} data-reveal>
              <p className="eyebrow">FROM FIRST LINE TO FINAL MOVE</p>
              <h2 id="build-heading">
                Bring a team.
                <br />
                <span>Build a contender.</span>
              </h2>
              <p>
                One team takes on all three games.
                <br />
                Solo or with up to four teammates.
              </p>
              <Link href="/teams" className={styles.textAction}>
                Meet the teams <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <ol className={styles.steps} data-stagger>
              <li>
                <span>01</span>
                <div>
                  <h3>Find your people</h3>
                  <p>
                    Get your team together. Join with the team password and
                    prepare for the arena.
                  </p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <h3>Train. Test. Repeat.</h3>
                  <p>
                    Build ML models for UNO and Bluff, and an LLM system for
                    Chess. Use the 24-hour window to refine your models and
                    harnesses.
                  </p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <h3>Let your models play</h3>
                  <p>
                    Your submissions face other teams in the official evaluation
                    environment. Every move belongs to your model.
                  </p>
                </div>
              </li>
            </ol>
          </section>
          <section className={styles.finalCta} data-reveal>
            <div>
              <p className="eyebrow">OCT 14 → OCT 15 / 2026</p>
              <h2>Make your move.</h2>
            </div>
            <Link href="/join-team" className="button button-primary">
              Join a team <span aria-hidden="true">↗</span>
            </Link>
          </section>
        </main>
        <footer className="site-footer">
          <Link href="/" className="footer-brand">
            TRIAD TACTICS<span>BY PRISM</span>
          </Link>
          <span>TECHTATVA 2026 · AI GAME ARENA</span>
          <Link href="/teams">Meet the teams ↗</Link>
        </footer>
      </div>
    </>
  );
}
