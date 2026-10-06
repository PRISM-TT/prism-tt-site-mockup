"use client";
import Link from "next/link";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useSession } from "./SessionProvider";
export function AccountNav({ className }: { className?: string }) {
  const { participant, signedOut } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!participant)
    return (
      <Link href="/sign-in" className={className}>
        Sign in
      </Link>
    );
  return (
    <div className={className}>
      <Link href="/my-team">My Team</Link>
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            await api.logout();
            signedOut();
          } catch (e) {
            setError(errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Signing out…" : "Log out"}
      </button>
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
