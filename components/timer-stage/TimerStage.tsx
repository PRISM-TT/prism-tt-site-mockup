"use client";

import { useLayoutEffect } from "react";
import { Countdown } from "@/components/countdown";
import styles from "./timer-stage.module.css";

export function TimerStage() {
  useLayoutEffect(() => {
    // A fresh visit opens at the countdown; explicit links to games keep their anchor.
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    if (!window.location.hash) {
      const previousBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      document.documentElement.style.scrollBehavior = previousBehavior;
    }
    return () => {
      history.scrollRestoration = previousRestoration;
    };
  }, []);

  return (
    <section
      id="top"
      data-timer-stage
      className={styles.stage}
      aria-label="Event countdown"
    >
      <div data-timer-core className={styles.core}>
        <div data-timer-entry>
          <Countdown hero />
        </div>
      </div>
    </section>
  );
}
