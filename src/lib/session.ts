import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { headers } from "next/headers";
import { getAuth } from "./auth";

export async function getServerSession() {
  const auth = getAuth();
  if (!auth) return null;

  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session) return null;
    const [member] = await getDb().select({ suspended: user.suspended })
      .from(user).where(eq(user.id, session.user.id));
    return member && !member.suspended ? session : null;
  } catch {
    return null;
  }
}
