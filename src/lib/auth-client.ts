"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

export async function signOut() {
  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager?.getSubscription();
      if (subscription) {
        await subscription.unsubscribe();
        await fetch("/api/push", {
          method: "DELETE",
          headers: { "Content-Type": "application/json", "x-hometna-push": "1" },
          body: JSON.stringify({ ...subscription.toJSON(), locale: "en" }),
          signal: AbortSignal.timeout(3000),
        });
      }
    } catch { /* Signing out must still work if push is unavailable. */ }
  }
  return authClient.signOut();
}
