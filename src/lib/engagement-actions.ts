"use server";

import { notifyPublication } from "@/lib/publication";
import { and, eq } from "drizzle-orm";
import { after } from "next/server";
import { pushKey, sendUpdates } from "./push";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { notifications } from "@/db/schema";
import { getServerSession } from "./session";
import { engagementStatement } from "./engagement";

export async function manageCommunity(form: FormData) {
  const session = await getServerSession();
  const statement = engagementStatement(session?.user.id, form);
  if (!statement) return false;
  const result = await getDb().execute(statement);
  if (!result.rows.length) return false;
  const action = form.get("action");
  const id = form.get("id");
  if (action === "approve" && typeof id === "string") notifyPublication("events", id);
  if (pushKey() && action !== "withdraw" && (action === "publish" || typeof id === "string")) {
    const eventId = action === "publish" ? undefined : String(id);
    after(() => sendUpdates(eventId).catch(() => console.warn("Push unavailable")));
  }
  revalidatePath("/[lang]", "layout");
  return true;
}

export async function markRead(form: FormData) {
  const session = await getServerSession();
  const id = form.get("id");
  if (!session?.user.id || typeof id !== "string" || !id) return;
  await getDb().update(notifications).set({ seen: true }).where(and(
    eq(notifications.userId, session.user.id), eq(notifications.seen, false),
    id === "all" ? undefined : eq(notifications.id, id)
  ));
  revalidatePath("/[lang]", "layout");
}
