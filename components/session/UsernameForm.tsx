"use client";

import { useRef, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useSession } from "./SessionProvider";
import styles from "@/app/teams/page.module.css";

export function UsernameForm() {
  const { participant } = useSession();
  return participant ? <UsernameEditor key={participant.id} /> : null;
}

function UsernameEditor() {
  const { participant, profileUpdated } = useSession();
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  if (!participant) return null;

  return (
    <section className={styles.naming} aria-labelledby="username-heading">
      <h2 id="username-heading" ref={heading} tabIndex={-1}>
        Your username
      </h2>
      {participant.username ? (
        <>
          <p>
            <strong>{participant.username}</strong>
          </p>
          <p role={saved ? "status" : undefined}>
            {saved ? "Username saved. " : ""}Your username is public and cannot
            be changed.
          </p>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError("");
            try {
              const updated = await api.setUsername(username.trim());
              profileUpdated(updated);
              setSaved(true);
              requestAnimationFrame(() => heading.current?.focus());
            } catch (error) {
              setError(errorMessage(error));
            } finally {
              setBusy(false);
            }
          }}
        >
          <p>
            Choose the username shown on team rosters. Your imported name stays
            private. You can set your username once.
          </p>
          <label htmlFor="username">Public username</label>
          <input
            id="username"
            name="username"
            required
            minLength={3}
            maxLength={24}
            pattern="[A-Za-z0-9_]{3,24}"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby={
              error ? "username-help username-error" : "username-help"
            }
            aria-invalid={error ? true : undefined}
            value={username}
            disabled={busy}
            onChange={(e) => {
              setUsername(e.target.value);
              setError("");
            }}
          />
          <p id="username-help">
            3–24 letters, numbers or underscores. Usernames are unique and saved
            in lowercase.
          </p>
          {error && (
            <p id="username-error" role="alert">
              {error}
            </p>
          )}
          <button className="button" disabled={busy}>
            {busy ? "Saving…" : "Set username"}
          </button>
        </form>
      )}
    </section>
  );
}
