"use client";

import Link from "next/link";
import { useSession } from "./SessionProvider";

/** Account actions follow the shared session without making the page a client component. */
export function AccountLink({ className }: { className?: string }) {
  const { participant, state } = useSession();
  if (state !== "ready") return null;

  return (
    <Link href={participant ? "/my-team" : "/register"} className={className}>
      {participant ? "My Team" : "Register"}{" "}
      <span aria-hidden="true">↗</span>
    </Link>
  );
}
