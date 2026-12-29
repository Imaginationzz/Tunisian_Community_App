import { cache } from "react";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { headers } from "next/headers";
import { getSessionCookie } from "better-auth/cookies";

// React shares this promise only within the current server render.
export const getServerSession = cache(async function getServerSession() {
  const requestHeaders = await headers();
  if (!getSessionCookie(requestHeaders)) return null;
  const { getAuth } = await import("./auth");
  const auth = getAuth();
  if (!auth) return null;

  try {
    const session = await auth.api.getSession({
      headers: requestHeaders,
    });
    if (!session) return null;
    const [member] = await getDb().select({ suspended: user.suspended })
      .from(user).where(eq(user.id, session.user.id));
    return member && !member.suspended ? session : null;
  } catch {
    return null;
  }
});
