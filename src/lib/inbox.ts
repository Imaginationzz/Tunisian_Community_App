import { and, eq, exists, gt, isNull, or } from "drizzle-orm";
import { getDb } from "@/db";
import { notifications, announcements } from "@/db/schema";

export function activeAnnouncements() {
  return and(eq(announcements.active, true), gt(announcements.expiresAt, new Date()));
}

export function inboxFor(userId: string) {
  return and(eq(notifications.userId, userId), or(isNull(notifications.announcementId),
    exists(getDb().select({ id: announcements.id }).from(announcements)
      .where(and(eq(announcements.id, notifications.announcementId), activeAnnouncements())))));
}
