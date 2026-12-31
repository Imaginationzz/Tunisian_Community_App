"use server";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { notificationPreferences } from "@/db/schema";
import { getServerSession } from "./session";
import { topics } from "./topics";

export async function savePreferences(form:FormData) {
  const session=await getServerSession();
  if(!session) return false;
  const selected=form.getAll("topics");
  const values={userId:session.user.id,topics:topics.filter(key=>selected.includes(key))};
  await getDb().insert(notificationPreferences).values(values)
    .onConflictDoUpdate({target:notificationPreferences.userId,set:{topics:values.topics}});
  revalidatePath("/[lang]/account","page");
  return true;
}
