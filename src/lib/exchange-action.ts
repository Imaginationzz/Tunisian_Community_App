"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getDb } from "@/db";
import { getServerSession } from "./session";
import { exchangeStatement } from "./exchange";

export async function exchange(form: FormData) {
  const session = await getServerSession();
  const statement = exchangeStatement(session?.user.id, form);
  if (!statement) return false;
  const result = await getDb().execute(statement);
  if (!result.rows.length) return false;
  if (form.get("action") === "choose") revalidateTag("public-listings");
  revalidatePath("/[lang]", "layout");
  return true;
}
