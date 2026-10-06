"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, errorMessage, type Team } from "@/lib/api";
import styles from "@/app/teams/page.module.css";
export function TeamDirectory() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const load = useCallback(async (next?: string) => {
    setBusy(true);
    setError("");
    try {
      const page = await api.teams(next);
      setTeams((t) => (next ? [...t, ...page.teams] : page.teams));
      setCursor(page.nextCursor);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const filtered = teams.filter((t) =>
    (t.name ?? t.id).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section aria-label="Team directory" aria-busy={busy}>
      <div className={styles.toolbar}>
        <span>Team directory</span>
        <label className={styles.search}>
          <span className="sr-only">Search loaded teams</span>
          <input
            type="search"
            placeholder="Search loaded teams"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      {error && (
        <div className={styles.empty}>
          <p role="alert">Team directory unavailable. {error}</p>
          <button className="button" onClick={() => void load()}>
            Retry
          </button>
        </div>
      )}
      {busy && <p role="status">Loading teams…</p>}
      {!busy && !error && !filtered.length && (
        <p role="status">
          {teams.length
            ? "No matching teams in the loaded directory."
            : "No imported teams are available yet."}
        </p>
      )}
      <div className={styles.teamGrid}>
        {filtered.map((team) => (
          <Link
            className={styles.teamCard}
            href={`/teams/${encodeURIComponent(team.id)}`}
            key={team.id}
          >
            <h2>{team.name ?? team.id}</h2>
            <p>{team.members.length} participants</p>
            <ul>
              {team.members.map((m) => (
                <li key={m.id}>
                  {m.name}
                  {m.isLeader ? " · Leader" : ""}
                </li>
              ))}
            </ul>
            <div className={styles.cardFoot}>View roster</div>
          </Link>
        ))}
      </div>
      {cursor && (
        <button
          className="button"
          disabled={busy}
          onClick={() => void load(cursor)}
        >
          Load more teams
        </button>
      )}
    </section>
  );
}
