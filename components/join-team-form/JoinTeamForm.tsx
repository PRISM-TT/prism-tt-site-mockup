import Link from "next/link";
export function JoinTeamForm() {
  return (
    <p>
      Teams are assigned from Techfest registrations.{" "}
      <Link href="/my-team">View my team</Link>
    </p>
  );
}
