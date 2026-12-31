import { sql } from "drizzle-orm";
import { getDb } from "@/db";
export async function preferencesReady() {
  const result=await getDb().execute(sql`SELECT to_regclass('public.notification_preferences') IS NOT NULL AS ready`);
  return result.rows[0]?.ready===true;
}
