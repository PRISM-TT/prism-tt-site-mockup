"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Countdown } from "@/components/countdown";
import styles from "./home-nav.module.css";

export function HomeNav({
  alwaysVisible: _alwaysVisible,
  sticky = false,
}: {
  alwaysVisible?: boolean;
  sticky?: boolean;
}) {
  const path = usePathname();
  return (
    <header data-home-header className={`${styles.header} ${sticky ? styles.sticky : ""}`}>
      <nav className={styles.nav} aria-label="Primary">
        <Link
          href={path === "/" ? "#top" : "/"}
          className={styles.brand}
          aria-label="Triad Tactics home"
        >
          <span className={styles.mark} aria-hidden="true">
            ◈
          </span>
          <span>
            TRIAD<span className={styles.brandSecond}>TACTICS</span>
          </span>
          <span className={styles.by}>BY Chroma</span>
        </Link>
        <div className={styles.headerClock} data-header-clock>
          <Countdown compact />
        </div>
        <div className={styles.actions}>
          <div className={styles.links}>
            <Link
              className={path === "/" ? styles.active : ""}
              aria-current={path === "/" ? "page" : undefined}
              href={path === "/" ? "#top" : "/"}
            >
              Arena
            </Link>
            <Link
              className={path.startsWith("/teams") ? styles.active : ""}
              aria-current={path === "/teams" ? "page" : undefined}
              href="/teams"
            >
              Teams
            </Link>
            <Link href="/#games">
              The games <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <Link href="/sign-in" className={styles.signIn}>
            Sign in <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
