"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { getServerSession } from "./session";
import { roleFor } from "./roles";
import { reviewStatement } from "./review-statement";

export async function submitReviewAction(form:FormData) {
  const actor=(await getServerSession())?.user.id;
  if(!actor) return false;
  const statement=reviewStatement(actor,roleFor(actor)==="admin",form);
  if(!statement) return false;
  const result=await getDb().execute(statement);
  if(!result.rows.length) return false;
  revalidatePath("/[lang]/community/services","layout");
  revalidatePath("/[lang]/admin/reviews","page");
  return true;
}
