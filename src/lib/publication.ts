import { after } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { sendUpdates } from "./push";
import { publicationQuery } from "./publication-query";
import { isTopic, type Topic } from "./topics";
import { preferencesReady } from "./preferences";

export function notifyPublication(topic: Topic | "community", id: string) {
  after(async () => {
    try {
      const db=getDb();
      const kind = topic==="community" ? (await db.execute(sql`SELECT board FROM community_posts WHERE id=${id}`)).rows[0]?.board : topic;
      if(typeof kind!=="string" || !isTopic(kind)) return;
      const ready=await preferencesReady();
      const statement=publicationQuery(kind,id,ready);
      if(!statement) return;
      const result=await db.execute(statement);
      if (result.rows.length) await sendUpdates(undefined, { kind, id, recipients: result.rows.map(r => String(r.user_id)) });
    } catch (error) {
      console.warn("Publication notification failed", topic, id, error instanceof Error ? error.name : "unknown");
    }
  });
}
