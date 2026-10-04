"use client";
import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import styles from "./page.module.css";

// Check if window is defined to avoid SSR issues with GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ROUNDS = [
  { no: "01", name: "Bluff", tag: "ML MODELS ONLY", desc: "A machine-learning model plays Bluff against other submitted models. LLMs and language-model agents are not permitted.", href: "/bluff" },
  { no: "02", name: "UNO", tag: "ML MODELS ONLY", desc: "A machine-learning model plays UNO against other submitted models. LLMs and language-model agents are not permitted.", href: "/uno" },
  { no: "03", name: "Chess", tag: "APPROVED LLM ONLY", desc: "A fine-tuned approved language model plays Chess against other teams' models. Engines, search algorithms, and rule-based move selection are prohibited.", href: "/chess" },
];

export default function Home() {
  const container = useRef(null);
  
  // Target: Oct 14, 2026 1:00 PM (Local time)
  const targetDate = new Date("2026-10-14T13:00:00").getTime();
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        clearInterval(interval);
      }
    }, 1000);
    
    // Call once initially to avoid 1s delay
    const now = new Date().getTime();
    const difference = targetDate - now;
    if (difference > 0) {
      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
      });
    }

    return () => clearInterval(interval);
  }, [targetDate]);

  useEffect(() => {
    // Home only: stop the browser restoring the games-section scroll
    // position on reload so refresh opens at the countdown.
    if (typeof window === "undefined" || !("scrollRestoration" in history)) return;
    const prev = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    return () => {
      history.scrollRestoration = prev;
    };
  }, []);

  useGSAP(() => {
    const tl = gsap.timeline();

    // Intro Animation
    tl.to(".intro-text", { opacity: 1, duration: 0.8, stagger: 0.3 })
      .to(".intro-text", { opacity: 0, duration: 0.6, stagger: 0.1, delay: 1.5 })
      .to(".intro-screen", { yPercent: -100, duration: 1.2, ease: "power4.inOut" })
      .from(".hero-countdown", { opacity: 0, scale: 0.9, duration: 1, ease: "power3.out" }, "-=0.5")
      .from(".bg-grid", { opacity: 0, duration: 1 }, "-=0.5");

    // Scroll Animations for Games
    gsap.utils.toArray(".game-box").forEach((box: any, i) => {
      gsap.from(box, {
        scrollTrigger: {
          trigger: box,
          start: "top 85%",
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        delay: i * 0.15
      });
    });

    // Infinite horizontal marquee
    gsap.to(".marquee-content", {
      xPercent: -50,
      ease: "none",
      duration: 15,
      repeat: -1
    });

    // Looping animation for the countdown numbers to make it feel alive
    gsap.to(".time-value", {
      opacity: 0.7,
      scale: 0.98,
      duration: 1.5,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
      stagger: 0.2
    });

  }, { scope: container });

  // Format with leading zero
  const fmt = (val: number) => val.toString().padStart(2, "0");

  const marqueeText = "TRIAD TACTICS — AI GAME ARENA — ";

  return (
    <main ref={container} id="top" className={styles.main}>
      {/* Fixed full-window backdrop (z -1, behind all content) + fixed
          top nav (out of flow, adds no height; fades in past half the
          first screen). Friend's hero, countdown, grid, marquee, cards
          and footer below are untouched. */}
      <HomeNav />
      {/* Intro Overlay */}
      <div className={`intro-screen ${styles.introScreen}`}>
        <h2 className="intro-text text-display-b" style={{ opacity: 0, color: "var(--prism-text-muted)", fontSize: "1rem", letterSpacing: "0.2em", marginBottom: "1rem", textTransform: "uppercase" }}>PRISM PRESENTS</h2>
        <h1 className="intro-text text-display" style={{ opacity: 0, fontSize: "clamp(3rem, 10vw, 8rem)", color: "var(--prism-text)", lineHeight: 1 }}>TRIAD TACTICS</h1>
      </div>

      {/* Hero / Countdown Section */}
      <section className={styles.heroSection}>
        <div className={`bg-grid ${styles.bgGrid}`}>
          <div className={styles.gridOverlay}></div>
        </div>
        
        <div className={`hero-countdown ${styles.heroCountdown}`}>
          <div className={styles.countdownBox}>
            <p className={`text-display-b ${styles.countdownLabel}`}>OCTOBER 14, 1:00 PM</p>
            <div className={styles.timerDisplay}>
              {mounted ? (
                <>
                  {timeLeft.days > 0 && (
                    <>
                      <div className={styles.timeBlock}>
                        <span className={`text-display time-value ${styles.timeValue}`}>{fmt(timeLeft.days)}</span>
                        <span className={`text-display-b ${styles.timeUnit}`}>DAYS</span>
                      </div>
                      <span className={`text-display ${styles.timeSep}`}>:</span>
                    </>
                  )}
                  <div className={styles.timeBlock}>
                    <span className={`text-display time-value ${styles.timeValue}`}>{fmt(timeLeft.hours)}</span>
                    <span className={`text-display-b ${styles.timeUnit}`}>HRS</span>
                  </div>
                  <span className={`text-display ${styles.timeSep}`}>:</span>
                  <div className={styles.timeBlock}>
                    <span className={`text-display time-value ${styles.timeValue}`}>{fmt(timeLeft.minutes)}</span>
                    <span className={`text-display-b ${styles.timeUnit}`}>MIN</span>
                  </div>
                  <span className={`text-display ${styles.timeSep}`}>:</span>
                  <div className={styles.timeBlock}>
                    <span className={`text-display time-value ${styles.timeValue}`}>{fmt(timeLeft.seconds)}</span>
                    <span className={`text-display-b ${styles.timeUnit}`}>SEC</span>
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.timeBlock}>
                    <span className={`text-display time-value ${styles.timeValue}`}>00</span>
                    <span className={`text-display-b ${styles.timeUnit}`}>DAYS</span>
                  </div>
                  <span className={`text-display ${styles.timeSep}`}>:</span>
                  <div className={styles.timeBlock}>
                    <span className={`text-display time-value ${styles.timeValue}`}>00</span>
                    <span className={`text-display-b ${styles.timeUnit}`}>HRS</span>
                  </div>
                  <span className={`text-display ${styles.timeSep}`}>:</span>
                  <div className={styles.timeBlock}>
                    <span className={`text-display time-value ${styles.timeValue}`}>00</span>
                    <span className={`text-display-b ${styles.timeUnit}`}>MIN</span>
                  </div>
                  <span className={`text-display ${styles.timeSep}`}>:</span>
                  <div className={styles.timeBlock}>
                    <span className={`text-display time-value ${styles.timeValue}`}>00</span>
                    <span className={`text-display-b ${styles.timeUnit}`}>SEC</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        <button 
          className={styles.scrollIndicator} 
          onClick={() => document.getElementById('marquee-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          aria-label="Scroll to Games"
        >
          <span className="text-display-b">SCROLL</span>
          <span className={styles.scrollArrow} aria-hidden="true">↓</span>
        </button>
      </section>

      {/* Large Scroll Title */}
      <section id="marquee-section" className={`large-title-container ${styles.largeTitleContainer}`}>
        <div className={`marquee-content ${styles.largeTitleWrapper}`}>
          <h1 className={`text-display ${styles.largeTitleScroll}`} aria-hidden="true">
            {marqueeText.repeat(4)}
          </h1>
          <h1 className={`text-display ${styles.largeTitleScroll}`} aria-hidden="true">
            {marqueeText.repeat(4)}
          </h1>
        </div>
      </section>

      {/* Games Section */}
      <section id="rounds" className={styles.gamesSection}>
        <h2 className={`text-display-b ${styles.sectionLabel}`}>THREE ROUNDS</h2>
        <div className={styles.gamesGrid}>
          {ROUNDS.map((round) => (
            <Link key={round.name} href={round.href} className={`game-box ${styles.gameBox}`}>
              <div className={styles.gameBoxTop}>
                <h3 className={`text-display ${styles.gameName}`}>
                  {round.name}
                  <span className={styles.gameArrow} aria-hidden="true">→</span>
                </h3>
              </div>
              <div className={styles.gameBoxBottom}>
                <span className={`text-display-b ${styles.gameTag}`}>{round.tag}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      
      {/* Footer / Info */}
      <footer className={styles.footer}>
        <p className={styles.footerNote}>
          Start time, submission window, and timezone are unconfirmed. Dates will be announced by the organizers.
        </p>
      </footer>
    </main>
  );
}
