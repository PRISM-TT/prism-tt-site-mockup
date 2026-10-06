import Link from "next/link";
import { AccountNav } from "@/components/session/AccountNav";
import styles from "./navbar.module.css";

/*
 * Navbar keeps static navigation on the server; AccountNav owns session interaction.
 * Wordmark left, links and account access right. Thin border, square corners.
 * Default `bar` is the boxed container. `sticky` is the below-hero row:
 * solid black, thin bottom border, made sticky by its page wrapper.
 */

export function Navbar({ variant = "bar" }: { variant?: "bar" | "sticky" }) {
  return (
    <nav
      aria-label="Primary"
      className={variant === "sticky" ? styles.sticky : styles.bar}
    >
      <Link href="/" className={`text-display ${styles.wordmark}`}>
        TRIAD&nbsp;TACTICS
      </Link>
      <div className={styles.links}>
        <Link href="/" className={`text-display ${styles.link}`}>
          Home
        </Link>
        <Link href="/games" className={`text-display ${styles.link}`}>
          Games
        </Link>
        <Link href="/#format" className={`text-display ${styles.link}`}>
          Format
        </Link>
      </div>
      <AccountNav className={styles.register} />
    </nav>
  );
}
