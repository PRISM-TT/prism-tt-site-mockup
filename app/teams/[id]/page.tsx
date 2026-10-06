import Link from "next/link";
import { HomeNav } from "@/components/home-nav";
import { TeamPanel } from "@/components/team-directory/TeamPanel";
import styles from "../page.module.css";
export const metadata = { title: "Team roster · Triad Tactics" };
export default async function TeamProfile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <HomeNav />
      <main className={styles.page}>
        <Link className={styles.back} href="/teams">
          ← All teams
        </Link>
        <h1 className={`text-display ${styles.title}`}>Team roster</h1>
        <TeamPanel id={id} />
      </main>
    </>
  );
}
