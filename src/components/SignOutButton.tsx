"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton({ label, redirectTo }: { label: string; redirectTo: string }) {
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut();
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <button type="button" className="btn btn-secondary btn-sm" onClick={handleSignOut}>
      <LogOut size={14} />
      <span>{label}</span>
    </button>
  );
}
