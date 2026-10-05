"use client";

import { useState } from "react";
import Link from "next/link";
import { rosterPreviews } from "@/lib/teams";
import styles from "@/app/teams/page.module.css";

export function TeamDirectory() {
  const [query, setQuery] = useState("");
  const [showPreview, setShowPreview] = useState(true);
  const previews = rosterPreviews.filter((team) =>
    team.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section aria-label="Team directory">
      <div className={styles.toolbar} data-reveal>
        <div className={styles.directoryLabel}>
          <span className={styles.signal} />
          TEAM DIRECTORY{" "}
          <span className={styles.count}>Awaiting registration</span>
        </div>
        <label className={styles.search}>
          <span aria-hidden="true">⌕</span>
          <input
            aria-label="Search teams"
            placeholder="Search teams…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
          />
        </label>
      </div>
      <div className={styles.previewNote} data-reveal>
        <div>
          <span className={styles.previewBadge}>LAYOUT PREVIEW</span>
          <p>
            No registered teams yet. These placeholder rosters show how the
            directory will work.
          </p>
        </div>
        <button type="button" onClick={() => setShowPreview(!showPreview)}>
          {showPreview ? "Hide preview" : "Show preview"}{" "}
          <span aria-hidden="true">{showPreview ? "−" : "+"}</span>
        </button>
      </div>
      {showPreview && previews.length > 0 ? (
        <div className={styles.teamGrid} data-stagger>
          {previews.map((team) => (
            <Link
              key={team.id}
              href={`/teams/${team.id}`}
              className={`${styles.teamCard} ${styles[team.accent]}`}
            >
              <div className={styles.cardHead}>
                <span className={styles.teamEmblem} aria-hidden="true">
                  {team.code}
                </span>
                <span className={styles.cardPreview}>PREVIEW</span>
              </div>
              <h2>{team.name}</h2>
              <p>
                Example roster · {team.slots} member{" "}
                {team.slots === 1 ? "slot" : "slots"}
              </p>
              <div className={styles.avatars} aria-hidden="true">
                {Array.from({ length: team.slots }, (_, index) => (
                  <span key={index}>{String(index + 1).padStart(2, "0")}</span>
                ))}
              </div>
              <div className={styles.cardFoot}>
                <span>View team members</span>
                <span aria-hidden="true">↗</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <span aria-hidden="true">{showPreview ? "⌕" : "◈"}</span>
          <h2>{showPreview ? "No matching teams" : "The arena is waiting."}</h2>
          <p>
            {showPreview
              ? "Try a different team name or clear your search."
              : "Registered teams and their members will appear here."}
          </p>
          {showPreview && (
            <button className="button" onClick={() => setQuery("")}>
              Clear search <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
