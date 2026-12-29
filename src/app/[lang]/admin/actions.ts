"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { getDb } from "@/db";
import { getServerSession } from "@/lib/session";
import { moderationStatement } from "@/lib/moderation";

export async function moderate(form: FormData) {
  const session = await getServerSession();
  const statement = moderationStatement(session?.user.id, form);
  if (!statement) return false;
  const result = await getDb().execute(statement);
  if (!result.rows.length) return false;
  revalidateTag("public-listings");
  revalidateTag("public-boards");
  revalidatePath("/[lang]", "layout");
  return true;
}
