import { HomeNav } from "@/components/home-nav";
import { TeamPanel } from "@/components/team-directory/TeamPanel";
import { UsernameForm } from "@/components/session/UsernameForm";
import styles from "@/app/teams/page.module.css";
export const metadata = { title: "My team · Triad Tactics" };
export default function MyTeamPage() {
  return (
    <>
      <HomeNav />
      <main className={styles.page}>
        <h1 className={`text-display ${styles.title}`}>My team</h1>
        <p className={styles.lede}>
          Your team and roster are assigned from your imported Techfest
          registration.
        </p>
        <TeamPanel />
        <UsernameForm />
      </main>
    </>
  );
}
