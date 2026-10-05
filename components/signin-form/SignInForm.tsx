"use client";

import { useState } from "react";
import { signInUser } from "@/lib/api";
import styles from "@/app/sign-in/page.module.css";

/*
 * SignInForm — the only client component on /sign-in.
 * Validates locally, then calls the lib/api.ts stub, which always
 * rejects with BACKEND_NOT_CONNECTED. Nothing is saved, sent, or stored.
 * No password field: sign-in is by registered name.
 */

export function SignInForm() {
  const [registeredName, setRegisteredName] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const name = registeredName.trim();
    if (name.length === 0) {
      setError("Registered name is required.");
      setStatus("");
      return;
    }
    setError("");

    signInUser({ registeredName: name }).catch(() => {
      setStatus("Sign-in isn't open yet. Nothing has been saved.");
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor="registered-name">
          <span className={styles.label}>Registered name</span>
        </label>
        <input
          id="registered-name"
          name="registeredName"
          type="text"
          autoComplete="username"
          required
          value={registeredName}
          onChange={(e) => setRegisteredName(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "registered-name-error" : undefined}
          className={styles.input}
          placeholder="Registered name"
        />
        {error ? (
          <p className={styles.error} id="registered-name-error">
            {error}
          </p>
        ) : null}
      </div>

      {status ? (
        <p className={styles.status} role="status" aria-live="polite">
          {status}
        </p>
      ) : (
        <p className={styles.status} role="status" aria-live="polite" hidden>
          No submission yet.
        </p>
      )}

      <button
        type="submit"
        className={`button button-primary ${styles.submit}`}
      >
        Sign in <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
