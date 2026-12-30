import { after } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { sendUpdates } from "./push";

export function notifyPublication(kind: "events" | "giveaways", id: string) {
  after(async () => {
    try {
      const event = kind === "events";
      const source = event
        ? sql`SELECT user_id,title FROM public.events WHERE id=${id} AND status='approved'`
        : sql`SELECT user_id,title FROM public.listings WHERE id=${id} AND type='giveaway' AND NOT hidden AND status='available'`;
      const prefix = kind + ":" + id + ":";
      const result = await getDb().execute(sql`
        INSERT INTO public.notifications(id,user_id,en,ar)
        SELECT ${prefix} || u.id, u.id,
          ${event ? "New event · " : "New giveaway · "} || p.title,
          ${event ? "فعالية جديدة · " : "هدية جديدة · "} || p.title
        FROM (${source}) p JOIN public."user" u ON u.id <> p.user_id
        WHERE NOT u.suspended
        ON CONFLICT (id) DO NOTHING RETURNING user_id`);
      if (result.rows.length) await sendUpdates(undefined, { kind, id, recipients: result.rows.map(r => String(r.user_id)) });
    } catch (error) {
      console.warn("Publication notification failed", kind, id, error instanceof Error ? error.name : "unknown");
    }
  });
}
