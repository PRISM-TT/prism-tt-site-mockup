"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArenaArt } from "@/components/arena-art";
import { ArenaCardFace } from "@/components/arena-card-face";
import { games, type GameId } from "@/lib/games";
import styles from "./hero-arena.module.css";

type Selection = { game: GameId; source: SVGGElement; origin: string };

// Measure the actual SVG matrix, including its fan angle and scroll entrance.
function sourceTransform(source: SVGGElement, hovered = false) {
  const face = source.querySelector<SVGGElement>(hovered ? ".arena-card-hover" : ".art-card");
  const matrix = face?.getScreenCTM();
  if (!matrix) return "none";
  const center = new DOMPoint(105, 150).matrixTransform(matrix);
  const angle = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
  const scale = Math.hypot(matrix.a, matrix.b);
  return `translate(${center.x - 105}px, ${center.y - 150}px) rotateZ(${angle}deg) rotateY(0deg) scale(${scale})`;
}

function destinationTransform(slot: HTMLElement) {
  const rect = slot.getBoundingClientRect();
  return `translate(${rect.x + rect.width / 2 - 105}px, ${rect.y + rect.height / 2 - 150}px) rotateZ(0deg) rotateY(180deg) scale(${rect.width / 210})`;
}

export function HeroArena() {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [closing, setClosing] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const flyingRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const closingRef = useRef(false);

  function select(game: GameId, source: SVGGElement) {
    if (selection) return;
    setClosing(false);
    closingRef.current = false;
    setSelection({ game, source, origin: sourceTransform(source, true) });
  }

  function dismiss() {
    const flying = flyingRef.current;
    if (!selection || !flying || closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const currentTransform = getComputedStyle(flying).transform;
    const wasOpening = animationRef.current?.playState === "running";
    animationRef.current?.cancel();
    const origin = sourceTransform(selection.source);
    const start = wasOpening ? currentTransform : flying.style.transform;
    flying.style.transform = origin;
    const animation = flying.animate(
      [{ transform: start }, { transform: origin }],
      {
        duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650,
        easing: "cubic-bezier(.4, 0, .2, 1)",
      },
    );
    animationRef.current = animation;
    void animation.finished.then(() => {
      dialogRef.current?.close();
      setSelection(null);
      selection.source.focus({ preventScroll: true });
    }).catch(() => {});
  }

  useLayoutEffect(() => {
    if (!selection) return;
    const dialog = dialogRef.current!;
    const flying = flyingRef.current!;
    const slot = slotRef.current!;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) {
      document.body.style.paddingRight = `${parseFloat(getComputedStyle(document.body).paddingRight) + scrollbar}px`;
    }
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    const destination = destinationTransform(slot);
    flying.style.transform = destination;
    animationRef.current = flying.animate(
      [{ transform: selection.origin }, { transform: destination }],
      {
        duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 800,
        easing: "cubic-bezier(.22, 1, .36, 1)",
      },
    );
    function resize() {
      if (closingRef.current) return;
      animationRef.current?.cancel();
      flying.style.transform = destinationTransform(slot);
    }
    window.addEventListener("resize", resize);
    // Track a mobile dialog's card while its details scroll.
    dialog.addEventListener("scroll", resize);
    return () => {
      animationRef.current?.cancel();
      window.removeEventListener("resize", resize);
      dialog.removeEventListener("scroll", resize);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      dialog.close();
    };
  }, [selection]);

  const game = selection ? games[selection.game] : null;
  const accent = game ? `var(--${game.accent === "pink" ? "prism-accent" : game.accent})` : undefined;

  return (
    <>
      <ArenaArt onSelect={select} activeGame={selection?.game} />
      {selection && game && (
        <dialog
          ref={dialogRef}
          className={`${styles.dialog} ${closing ? styles.closing : ""}`}
          style={{ "--game-color": accent } as CSSProperties}
          aria-labelledby="arena-game-title"
          aria-describedby="arena-game-description"
          onCancel={(event) => { event.preventDefault(); dismiss(); }}
          onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
        >
          <div className={styles.scene}>
            <div ref={slotRef} className={styles.cardSlot} aria-hidden="true" />
            <div className={styles.details}>
              <button ref={closeRef} type="button" className={styles.close} onClick={dismiss} aria-label="Close game details">
                <span aria-hidden="true">×</span>
              </button>
              <p className={styles.eyebrow}>{game.mode} / {game.code}</p>
              <h2 id="arena-game-title" className="text-display">{game.name}</h2>
              <p className={styles.tagline}>{game.tagline}</p>
              <p id="arena-game-description" className={styles.description}>{game.description}</p>
              <ul className={styles.rules}>
                {game.rules.map(([title, description]) => (
                  <li key={title}><h3>{title}</h3><p>{description}</p></li>
                ))}
              </ul>
              <Link href={`/${selection.game}`} className={styles.link}>
                Explore {game.name} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <div ref={flyingRef} className={styles.flyingCard} aria-hidden="true">
            <svg viewBox="0 0 210 300" fill="none" className={styles.front}>
              <ArenaCardFace game={selection.game} />
            </svg>
            <svg viewBox="0 0 210 300" fill="none" className={styles.back}>
              <ArenaCardFace game={selection.game} back />
            </svg>
          </div>
        </dialog>
      )}
    </>
  );
}
