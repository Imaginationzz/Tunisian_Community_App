import { sql } from "drizzle-orm";
import { z } from "zod";
import { roleFor } from "./roles";
import { createListingSchema } from "./validation";

export const actions = ["suspend", "reactivate", "hide", "restore", "feature", "unfeature", "edit", "remove", "resolve", "dismiss"] as const;
export type Action = typeof actions[number];

const target = z.string().trim().min(1).max(255);
const input = z.object({ action: z.enum(actions), id: target });
const changes = createListingSchema.pick({ title: true, description: true });

// The caller supplies the authenticated session ID, never an ID from the form.
export function moderationStatement(actor: string | undefined, data: FormData) {
  if (!actor || roleFor(actor) !== "admin") return null;
  const fields = Object.fromEntries(data);
  const parsed = input.safeParse(fields);
  if (!parsed.success) return null;
  const { action, id } = parsed.data;
  let change;
  switch (action) {
    case "suspend":
    case "reactivate": {
      const suspend = action === "suspend";
      if (suspend && roleFor(id) === "admin") return null;
      change = sql`UPDATE public."user" SET suspended = ${suspend}, updated_at = now()
        WHERE id = ${id} AND suspended <> ${suspend}`;
      break;
    }
    case "resolve":
    case "dismiss":
      change = sql`UPDATE public.listing_reports SET status = ${action === "resolve" ? "resolved" : "dismissed"}
        WHERE id = ${id} AND status = 'open'`;
      break;
    case "hide":
      change = sql`UPDATE public.listings SET hidden = true, featured = false, updated_at = now()
        WHERE id = ${id} AND NOT hidden`;
      break;
    case "restore":
      change = sql`UPDATE public.listings SET hidden = false, updated_at = now()
        WHERE id = ${id} AND hidden`;
      break;
    case "feature":
      change = sql`UPDATE public.listings SET featured = true, updated_at = now()
        WHERE id = ${id} AND NOT hidden AND NOT featured AND type = 'giveaway' AND status = 'available'`;
      break;
    case "unfeature":
      change = sql`UPDATE public.listings SET featured = false, updated_at = now()
        WHERE id = ${id} AND featured`;
      break;
    case "edit": {
      const edit = changes.safeParse(fields);
      if (!edit.success) return null;
      change = sql`UPDATE public.listings SET title = ${edit.data.title},
        description = ${edit.data.description}, updated_at = now() WHERE id = ${id}`;
      break;
    }
    case "remove":
      change = sql`DELETE FROM public.listings WHERE id = ${id} AND hidden`;
      break;
  }

  // One statement keeps the audit record and session revocation atomic.
  const revoke = action === "suspend" ? sql`, revoked AS (
    DELETE FROM public.session WHERE user_id IN (SELECT id FROM changed)
  )` : sql.empty();
  return sql`WITH changed AS (${change} RETURNING id)${revoke}
    INSERT INTO public.moderation_log (id, actor_id, target_id, action)
    SELECT ${crypto.randomUUID()}, ${actor}, id, ${action} FROM changed RETURNING id`;
}
