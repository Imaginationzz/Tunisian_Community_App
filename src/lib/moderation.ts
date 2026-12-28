import { sql } from "drizzle-orm";
import { z } from "zod";
import { roleFor } from "./roles";
import { giveawayEdit, requestEdit } from "./validation";

export const actions = ["suspend", "reactivate", "hide", "restore", "feature", "unfeature", "edit", "remove", "resolve", "dismiss", "trust", "untrust"] as const;
export type Action = typeof actions[number];

const target = z.string().trim().min(1).max(255);
const input = z.object({ action: z.enum(actions), id: target });

// The caller supplies the authenticated session ID, never an ID from the form.
export function moderationStatement(actor: string | undefined, data: FormData) {
  if (!actor || roleFor(actor) !== "admin") return null;
  const fields = Object.fromEntries(data);
  const parsed = input.safeParse(fields);
  if (!parsed.success) return null;
  const { action, id } = parsed.data;
  let change;
  switch (action) {
    case "trust":
    case "untrust":
      change = sql`UPDATE public."user" SET trusted=${action === "trust"}, updated_at=now()
        WHERE id=${id} AND NOT suspended AND trusted<>${action === "trust"}`;
      break;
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
      const changes = fields.type === "giveaway" ? giveawayEdit : requestEdit;
      const edit = changes.safeParse(fields);
      if (!edit.success) return null;
      change = sql`UPDATE public.listings SET title = ${edit.data.title},
        description = ${edit.data.description}, updated_at = now() WHERE id = ${id}
        AND (type = 'giveaway' OR ${edit.data.description.length} >= 10)`;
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
  const report = action === "resolve" || action === "dismiss";
  const member = action === "trust" || action === "untrust" || action === "suspend" || action === "reactivate";
  const recipient = member ? sql`id` : report ? sql`reporter_id` : sql`user_id`;
  const message = {
    trust: ["Trusted member badge granted", "تم منحك شارة عضو موثوق"],
    untrust: ["Trusted member badge removed", "تمت إزالة شارة العضو الموثوق"],
    resolve: ["Your report was resolved", "تمت معالجة بلاغك"],
    dismiss: ["Your report was dismissed", "تم رفض بلاغك"],
    edit: ["An admin edited your listing", "عدّلت الإدارة إعلانك"],
    hide: ["Your listing was hidden", "تم إخفاء إعلانك"],
    restore: ["Your listing was restored", "تمت إعادة نشر إعلانك"],
    feature: ["Your listing was featured", "تم تمييز إعلانك"],
    unfeature: ["Your listing is no longer featured", "تم إلغاء تمييز إعلانك"],
    remove: ["Your listing was removed", "تم حذف إعلانك"],
    suspend: ["Your account was suspended", "تم تعليق حسابك"],
    reactivate: ["Your account was reactivated", "تمت إعادة تفعيل حسابك"],
  }[action];
  const suffix = member ? sql`''` : report
    ? sql`' · ' || (SELECT title FROM public.listings WHERE id=listing_id)`
    : sql`' · ' || title`;
  return sql`WITH changed AS (${change} RETURNING id, ${recipient} AS recipient, ${suffix} AS suffix)${revoke},
    sent AS (
      INSERT INTO public.notifications(id,user_id,en,ar)
      SELECT ${crypto.randomUUID()},recipient,${message[0]} || suffix,${message[1]} || suffix FROM changed
    )
    INSERT INTO public.moderation_log (id, actor_id, target_id, action)
    SELECT ${crypto.randomUUID()}, ${actor}, id, ${action} FROM changed RETURNING id`;
}
