"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  api,
  ApiError,
  errorMessage,
  type AssignedTeam,
  type Team,
} from "@/lib/api";
import { useSession } from "@/components/session/SessionProvider";
import styles from "@/app/teams/page.module.css";
export function TeamPanel({ id }: { id?: string }) {
  const session = useSession();
  const [team, setTeam] = useState<Team | AssignedTeam | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [name, setName] = useState("");
  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setTeam(id ? await api.team(id) : await api.myTeam());
    } catch (e) {
      setTeam(null);
      setError(
        e instanceof ApiError && e.code === "UNAUTHENTICATED"
          ? "Your session has expired. Sign in to view your team."
          : errorMessage(e),
      );
    } finally {
      setBusy(false);
    }
  }, [id]);
  useEffect(() => {
    if (id || session.participant) void load();
    else {
      setTeam(null);
      setBusy(false);
    }
  }, [id, session.participant, load]);
  if (!id && !session.participant)
    return (
      <div className={styles.empty}>
        <p role="status">
          {session.state === "loading"
            ? "Checking participant access…"
            : session.state === "unavailable"
              ? "Participant access is unavailable. Please try again later."
              : "Sign in to view your automatically assigned team."}
        </p>
        <Link className="button" href="/sign-in">
          Sign in
        </Link>
        <button className="button" onClick={() => void session.refresh()}>
          Retry
        </button>
      </div>
    );
  return (
    <section aria-busy={busy}>
      {busy && <p role="status">Loading team…</p>}
      {error && <p role="alert">{error}</p>}
      {!team && !busy && (
        <button className="button" onClick={() => void load()}>
          Retry
        </button>
      )}
      {team && (
        <>
          <h2 className={styles.profileTitle}>{team.name ?? team.id}</h2>
          <p>Team ID: {team.id}</p>
          <div className={styles.roster}>
            {team.members.map((member) => (
              <div key={member.id} className={styles.member}>
                <div>
                  <h3>{member.name}</h3>
                  <p>{member.isLeader ? "Leader" : "Participant"}</p>
                </div>
              </div>
            ))}
          </div>
          {"canName" in team && team.canName && !team.name && (
            <form
              className={styles.naming}
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy) return;
                setBusy(true);
                setError("");
                try {
                  setTeam(await api.nameTeam(name.trim()));
                  setName("");
                } catch (e) {
                  setError(errorMessage(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <p>
                The verified leader may name the team once. The name cannot be
                changed afterward.
              </p>
              <label htmlFor="team-name">Team name (2–60 characters)</label>
              <input
                id="team-name"
                required
                minLength={2}
                maxLength={60}
                value={name}
                disabled={busy}
                onChange={(e) => setName(e.target.value)}
              />
              <button className="button" disabled={busy}>
                Save team name
              </button>
            </form>
          )}
          {!id && (
            <p>
              Submissions are unavailable. The official submission service has
              not been configured.
            </p>
          )}
        </>
      )}
    </section>
  );
}
