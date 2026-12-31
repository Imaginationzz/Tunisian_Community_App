import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { events, pushSubscriptions, user } from "@/db/schema";
import { isPushEndpoint } from "./push-data";
import type { Topic } from "./topics";

export function pushKey() {
  return process.env.VAPID_PRIVATE_KEY && process.env.VAPID_SUBJECT ? process.env.VAPID_PUBLIC_KEY : undefined;
}

export async function sendUpdates(eventId?: string, publication?: { kind: Topic | "review-event" | "review-post"; id: string; recipients: string[] }) {
  const publicKey = pushKey();
  if (!publicKey) return;
  const db = getDb();
  const recipient = eventId ? db.select({ id: events.userId }).from(events).where(eq(events.id, eventId)) : undefined;
  const rows = await db.select({ device: pushSubscriptions }).from(pushSubscriptions)
    .innerJoin(user, eq(pushSubscriptions.userId, user.id))
    .where(and(eq(user.suspended, false), publication ? inArray(user.id, publication.recipients) : recipient ? eq(user.id, recipient) : undefined));

  const { sendNotification } = await import("web-push");
  for (let i = 0; i < rows.length; i += 10) {
    await Promise.all(rows.slice(i, i + 10).map(async ({ device }) => {
      const { endpoint, auth, p256dh, locale } = device;
      if (!isPushEndpoint(endpoint)) return;
      try {
        await sendNotification({ endpoint, keys: { auth, p256dh } }, publication ? JSON.stringify({ locale, kind: publication.kind, id: publication.id }) : locale, {
          TTL: 3600, timeout: 5000,
          vapidDetails: { subject: process.env.VAPID_SUBJECT!, publicKey, privateKey: process.env.VAPID_PRIVATE_KEY! },
        });
      } catch (err) {
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 410 || code === 404) {
          await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
        } else console.warn("Push delivery failed", code);
      }
    }));
  }
}
