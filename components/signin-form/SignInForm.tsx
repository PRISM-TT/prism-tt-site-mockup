"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { useSession } from "@/components/session/SessionProvider";
import { PasswordField } from "@/components/account/PasswordField";
import {
  REGISTRATION_PATTERN,
  REGISTRATION_MESSAGE,
} from "@/shared/registration";
import styles from "@/app/sign-in/page.module.css";
export function SignInForm() {
  const [registrationNumber, setNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const session = useSession();
  const router = useRouter();
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        if (!REGISTRATION_PATTERN.test(registrationNumber.trim())) {
          setError(REGISTRATION_MESSAGE);
          return;
        }
        if (!password) {
          setError("Enter your registration number and password.");
          return;
        }
        setBusy(true);
        setError("");
        try {
          session.signedIn(
            await api.login(registrationNumber.trim(), password),
          );
          setPassword("");
          router.push("/my-team");
        } catch (e) {
          setError(errorMessage(e));
        } finally {
          setBusy(false);
        }
      }}
      aria-busy={busy}
    >
      <fieldset disabled={busy} className="account-fields">
        <div className={styles.field}>
          <label htmlFor="registration-number" className={styles.label}>
            Registration number
          </label>
          <input
            className={styles.input}
            id="registration-number"
            name="registrationNumber"
            autoComplete="username"
            required
            inputMode="numeric"
            pattern="[0-9]{12}"
            minLength={12}
            maxLength={12}
            placeholder="251090050450"
            aria-describedby="registration-help"
            value={registrationNumber}
            onChange={(e) => setNumber(e.target.value)}
          />
          <p id="registration-help" className={styles.hint}>
            Enter all 12 digits of your registration number.
          </p>
        </div>
        <PasswordField value={password} onChange={setPassword} />
        <p>
          <Link href="/forgot-password">Forgot password?</Link>
        </p>
        <p role="alert" className={styles.error}>
          {error}
        </p>
        <button
          className={`button button-primary ${styles.submit}`}
          type="submit"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </fieldset>
      <p className={styles.swap}>
        First visit? <Link href="/register">Register your account</Link>
      </p>
    </form>
  );
}
