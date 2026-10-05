"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import styles from "./reveal.module.css";

/*
 * Reveal — JS-driven entrance (opacity 0 + translateY 12px → visible).
 * Mirrors the verified live-Chroma reveal behavior. Content stays visible
 * when JS is disabled (hidden state is only applied inside the effect);
 * no animation under prefers-reduced-motion. Above-fold content appears
 * instantly (observer fires before first repaint of the hidden state);
 * below-fold content animates in on scroll.
 */

interface RevealProps {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly className?: string;
}

export function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add(styles.hidden);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add(styles.visible);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${className}`}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
