import type { Metadata } from "next";
import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import { RegisterForm } from "@/components/register-form";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Activate account · Triad Tactics",
  description: "Activate your imported Techfest registration.",
};

export default function RegisterPage() {
  return (
    <>
      <HomeNav alwaysVisible />
      <main className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Triad Tactics — Participant access</p>
          <h1 className={`text-display ${styles.title}`}>Activate account</h1>
          <p className={styles.note}>
            Register on Techfest first. Your registration number identifies the
            imported record; verification goes to the email on that record.
            Email delivery must be configured before activation is available.
          </p>
        </header>
        <div className={styles.formWrap}>
          <RegisterForm />
          <p className={styles.swap}>
            Already registered?{" "}
            <Link href="/sign-in" className={styles.swapLink}>
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
