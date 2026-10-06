"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api, errorMessage, type Challenge, type Purpose } from "@/lib/api";
import { PasswordField } from "./PasswordField";
import { useSession } from "@/components/session/SessionProvider";
import {
  REGISTRATION_PATTERN,
  REGISTRATION_MESSAGE,
} from "@/shared/registration";
import styles from "@/app/sign-in/page.module.css";
export function PasswordFlow({ purpose }: { purpose: Purpose }) {
  const { signedOut } = useSession();
  const [number, setNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [grant, setGrant] = useState("");
  const [grantExpiry, setGrantExpiry] = useState(0);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [step, setStep] = useState<"number" | "otp" | "password" | "done">(
    "number",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(0);
  const [offset, setOffset] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [step]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now() + offset), 1000);
    return () => clearInterval(timer);
  }, [offset]);
  async function send() {
    const before = Date.now();
    const result = await api.requestOtp(purpose, number.trim());
    const drift = Date.parse(result.serverTime) - (before + Date.now()) / 2;
    setOffset(drift);
    setNow(Date.now() + drift);
    setChallenge(result);
    setOtp("");
    setStep("otp");
  }
  const resendSeconds = challenge
    ? Math.max(0, Math.ceil((Date.parse(challenge.resendAt) - now) / 1000))
    : 0;
  const expired =
    step === "otp"
      ? !!challenge && now >= Date.parse(challenge.expiresAt)
      : step === "password" && now >= grantExpiry;
  return (
    <form
      aria-busy={busy}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setError("");
        if (step === "number" && !REGISTRATION_PATTERN.test(number.trim())) {
          setError(REGISTRATION_MESSAGE);
          return;
        }
        if (expired) {
          setError(
            "This authorization has expired. Start again to request a new code.",
          );
          return;
        }
        if (
          step === "password" &&
          (password.length < 12 ||
            password.length > 128 ||
            password !== confirmation)
        ) {
          setError("Use 12–128 characters and enter the same password twice.");
          return;
        }
        setBusy(true);
        try {
          if (step === "number") await send();
          else if (step === "otp" && challenge) {
            const result = await api.verifyOtp(
              purpose,
              challenge.challengeId,
              otp,
            );
            setGrant(result.grant);
            setGrantExpiry(Date.parse(result.expiresAt));
            setOtp("");
            setStep("password");
          } else if (step === "password") {
            await api.setPassword(purpose, grant, password);
            signedOut();
            setGrant("");
            setPassword("");
            setConfirmation("");
            setNumber("");
            setChallenge(null);
            setStep("done");
          }
        } catch (e) {
          setError(errorMessage(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 ref={heading} tabIndex={-1} className={styles.formTitle}>
        {step === "number"
          ? "Registration number"
          : step === "otp"
            ? challenge?.deliveryMode === "dummy"
              ? "Enter test verification code"
              : "Check your email"
            : step === "password"
              ? "Set your password"
              : "Password saved"}
      </h2>
      <fieldset disabled={busy} className="account-fields">
        {step === "number" && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="registration-number">
              Techfest registration number
            </label>
            <input
              id="registration-number"
              autoComplete="username"
              className={styles.input}
              required
              inputMode="numeric"
              pattern="[0-9]{12}"
              minLength={12}
              maxLength={12}
              placeholder="251090050450"
              aria-describedby="registration-help"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
            <p id="registration-help" className={styles.hint}>
              Enter all 12 digits of your registration number.
            </p>
          </div>
        )}
        {step === "otp" && (
          <>
            <p className={styles.hint}>{challenge?.message}</p>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="otp">
                Email verification code
              </label>
              <input
                id="otp"
                className={styles.input}
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>
            <p role="status" className={styles.hint}>
              {expired ? "Code expired." : "Codes expire after 10 minutes."}
            </p>
            <button
              type="button"
              className="button"
              disabled={resendSeconds > 0}
              onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  await send();
                } catch (e) {
                  setError(errorMessage(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              {resendSeconds > 0
                ? `Resend in ${resendSeconds}s`
                : "Resend code"}
            </button>
          </>
        )}
        {step === "password" && (
          <>
            <p className={styles.hint}>
              Use 12–128 characters.{" "}
              {expired
                ? "Authorization expired. Start again."
                : "Save within 10 minutes."}
            </p>
            <PasswordField isNew value={password} onChange={setPassword} />
            <PasswordField
              id="confirmation"
              label="Confirm password"
              isNew
              value={confirmation}
              onChange={setConfirmation}
            />
          </>
        )}
        <p role="alert" className={styles.error}>
          {error}
        </p>
        {step !== "done" && (
          <button
            type="submit"
            disabled={expired}
            className="button button-primary"
          >
            {busy
              ? "Please wait…"
              : step === "number"
                ? "Send verification code"
                : step === "otp"
                  ? "Verify code"
                  : "Save password"}
          </button>
        )}
        {step !== "number" && step !== "done" && (
          <button
            className="button"
            type="button"
            onClick={() => {
              setStep("number");
              setChallenge(null);
              setGrant("");
              setOtp("");
              setPassword("");
              setConfirmation("");
              setError("");
            }}
          >
            Start again
          </button>
        )}
        {step === "done" && (
          <p>
            Your password is ready.{" "}
            <Link href="/sign-in">Return to sign in</Link>
          </p>
        )}
      </fieldset>
    </form>
  );
}
