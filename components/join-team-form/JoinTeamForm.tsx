"use client";

import { useState } from "react";
import styles from "@/app/sign-in/page.module.css";

export function JoinTeamForm({ initialTeam = "" }: { initialTeam?: string }) {
  const [team, setTeam] = useState(initialTeam);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState<{ team?: string; password?: string }>(
    {},
  );
  const [status, setStatus] = useState("");
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = {
      team: team.trim() ? undefined : "Enter the team name.",
      password: password ? undefined : "Enter the team password.",
    };
    setErrors(next);
    setStatus(
      next.team || next.password
        ? ""
        : "This is a preview. Team joining is not connected yet. Your details have not been saved or sent.",
    );
  }
  return (
    <form onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor="team-name" className={styles.label}>
          Team name
        </label>
        <input
          className={styles.input}
          id="team-name"
          name="team"
          placeholder="Enter your team name"
          value={team}
          onChange={(e) => setTeam(e.target.value)}
          required
          aria-invalid={!!errors.team}
          aria-describedby={errors.team ? "team-error" : undefined}
        />
        {errors.team && (
          <p className={styles.error} id="team-error">
            {errors.team}
          </p>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="team-password" className={styles.label}>
          Team password
        </label>
        <div className={styles.passwordWrap}>
          <input
            className={styles.input}
            id="team-password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="off"
            placeholder="Enter the team password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            aria-invalid={!!errors.password}
            aria-describedby="password-hint password-error"
          />
          <button
            type="button"
            className={styles.showPassword}
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide team password" : "Show team password"}
            aria-pressed={visible}
          >
            {visible ? "Hide" : "Show"}
          </button>
        </div>
        <p className={styles.hint} id="password-hint">
          Ask a teammate for your team&apos;s password.
        </p>
        <p className={styles.error} id="password-error">
          {errors.password}
        </p>
      </div>
      <button
        type="submit"
        className={`button button-primary ${styles.submit}`}
      >
        Join team <span aria-hidden="true">↗</span>
      </button>
      <p role="status" className={styles.status}>
        {status}
      </p>
    </form>
  );
}
