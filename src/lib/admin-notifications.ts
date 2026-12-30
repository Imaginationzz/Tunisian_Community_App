import { and, eq, inArray } from "drizzle-orm";
import { after } from "next/server";
import { getDb } from "@/db";
import { notifications, user } from "@/db/schema";
import { adminIds } from "./roles";
import { sendUpdates } from "./push";

export async function notifyAdmins(kind: "review-event" | "review-post", id: string, title: string) {
  const ids = adminIds();
  if (!ids.length) return;
  try {
    const db = getDb();
    const admins = await db.select({ id: user.id }).from(user)
      .where(and(inArray(user.id, ids), eq(user.suspended, false)));
    if (!admins.length) return;
    const event = kind === "review-event";
    const en = (event ? "Event awaiting approval" : "Post awaiting approval") + " · " + title;
    const ar = (event ? "فعالية بانتظار الموافقة" : "منشور بانتظار الموافقة") + " · " + title;
    // Refresh the existing inbox entry when a member resubmits a post.
    const rows = await db.insert(notifications).values(admins.map(admin => ({
      id: kind + ":" + id + ":" + admin.id, userId: admin.id, en, ar,
    }))).onConflictDoUpdate({
      target: notifications.id, set: { en, ar, seen: false, createdAt: new Date() },
    }).returning({ userId: notifications.userId });
    if (rows.length) {
      after(() => sendUpdates(undefined, { kind, id, recipients: rows.map(row => row.userId) })
        .catch(() => console.warn("Admin push unavailable")));
    }
  } catch (error) {
    console.warn("Admin notification failed", kind, id, error instanceof Error ? error.name : "unknown");
  }
}
