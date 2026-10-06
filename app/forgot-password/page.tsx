import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import { PasswordFlow } from "@/components/account/PasswordFlow";
import styles from "@/app/register/page.module.css";
export const metadata = { title: "Reset password · Triad Tactics" };
export default function ForgotPasswordPage() {
  return (
    <>
      <HomeNav />
      <main className={styles.page}>
        <h1 className={`text-display ${styles.title}`}>Reset password</h1>
        <p className={styles.note}>
          Verify with the email on your imported Techfest record. Resetting your
          password signs out all existing sessions.
        </p>
        <div className={styles.formWrap}>
          <PasswordFlow purpose="reset" />
          <p className={styles.swap}>
            <Link href="/sign-in">Return to sign in</Link>
          </p>
        </div>
      </main>
    </>
  );
}
