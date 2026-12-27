"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { favorites, listings, reports } from "@/db/schema";
import { getServerSession } from "./session";
import { listingAction } from "./community";

export async function updateListing(id: string, form: FormData) {
  const session = await getServerSession();
  const userId = session?.user.id;
  const result = listingAction.safeParse(Object.fromEntries(form));
  if (!userId || typeof id !== "string" || !result.success) return false;
  const db = getDb();
  const data = result.data;
  if (data.action === "unsave") {
    await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.listingId, id)));
  } else {
    const [item] = await db.select({ owner: listings.userId }).from(listings)
      .where(and(eq(listings.id, id), eq(listings.hidden, false)));
    if (!item) return false;
    if (data.action === "report") {
      if (item.owner === userId) return false;
      await db.insert(reports).values({
        id: crypto.randomUUID(), reporterId: userId, listingId: id,
        reason: data.reason, details: data.details,
      }).onConflictDoNothing();
    } else {
      await db.insert(favorites).values({ userId, listingId: id }).onConflictDoNothing();
    }
  }
  revalidatePath("/[lang]/account", "page");
  revalidatePath("/[lang]/giveaways/[id]", "page");
  revalidatePath("/[lang]/requests/[id]", "page");
  return true;
}
