import { sql } from "drizzle-orm";
import { z } from "zod";
import { roleFor } from "./roles";
import { createEventSchema } from "./validation";

const notice = z.object({
  en: z.string().trim().min(3).max(500),
  ar: z.string().trim().min(3).max(500),
  days: z.coerce.number().int().min(1).max(90),
});

const decisions = {
  approve: ["Event approved", "تم قبول الفعالية"],
  reject: ["Event rejected", "تم رفض الفعالية"],
  cancel: ["Event cancelled", "تم إلغاء الفعالية"],
  feature: ["Event featured", "تم تمييز الفعالية"],
  unfeature: ["Event no longer featured", "تم إلغاء تمييز الفعالية"],
  edit: ["Event updated", "تم تعديل الفعالية"],
};
const eventAction = z.enum(Object.keys(decisions) as (keyof typeof decisions)[]);

// Actor comes only from the verified session. Write the change, notice and audit entry together.
export function engagementStatement(actor: string | undefined, form: FormData) {
  if (!actor || roleFor(actor) !== "admin") return null;
  const input = Object.fromEntries(form);
  const action = input.action;
  const id = input.id;
  const audit = (kind: string) => sql`INSERT INTO public.moderation_log(id,actor_id,target_id,action)
    SELECT ${crypto.randomUUID()}, ${actor}, id, ${kind} FROM changed RETURNING id`;

  if (action === "publish") {
    const parsed = notice.safeParse(input);
    if (!parsed.success) return null;
    const { en, ar, days } = parsed.data;
    return sql`WITH changed AS (
      INSERT INTO public.announcements(id,en,ar,expires_at)
      VALUES (${crypto.randomUUID()},${en},${ar},timezone('UTC',now()) + ${days}::int * interval '1 day')
      RETURNING id,en,ar
    ), sent AS (
      INSERT INTO public.notifications(id,user_id,en,ar,announcement_id)
      SELECT gen_random_uuid()::text,u.id,c.en,c.ar,c.id FROM public."user" u CROSS JOIN changed c
      WHERE NOT u.suspended
    ) ${audit("announcement.publish")}`;
  }
  if (typeof id !== "string" || !id || id.length > 255) return null;
  if (action === "withdraw") {
    return sql`WITH changed AS (
      UPDATE public.announcements SET active=false WHERE id=${id} AND active RETURNING id
    ) ${audit("announcement.withdraw")}`;
  }
  const parsed = eventAction.safeParse(action);
  if (!parsed.success) return null;
  const kind = parsed.data;
  const [en, ar] = decisions[kind];
  let change;
  switch (kind) {
    case "approve":
    case "reject":
      change = sql`status=${kind === "approve" ? "approved" : "rejected"} WHERE id=${id} AND status='pending'`;
      break;
    case "cancel":
      change = sql`status='cancelled', featured=false WHERE id=${id} AND status='approved'`;
      break;
    case "feature":
    case "unfeature":
      change = sql`featured=${kind === "feature"} WHERE id=${id} AND status='approved'
        AND featured<>${kind === "feature"} AND (${kind === "unfeature"} OR starts_at > timezone('UTC',now()))`;
      break;
    case "edit": {
      const edit = createEventSchema.safeParse(input);
      if (!edit.success) return null;
      const e = edit.data;
      change = sql`title=${e.title}, description=${e.description}, location=${e.location},
        area=${e.area}, category=${e.category}, rsvp_url=${e.rsvpUrl},
        starts_at=${new Date(e.startsAt).toISOString()}::timestamptz AT TIME ZONE 'UTC'
        WHERE id=${id} AND status IN ('pending','approved')`;
      break;
    }
  }
  return sql`WITH changed AS (
    UPDATE public.events SET updated_at=now(), ${change} RETURNING id,user_id,title
  ), sent AS (
    INSERT INTO public.notifications(id,user_id,en,ar)
    SELECT ${crypto.randomUUID()},user_id,${en} || ' · ' || title,${ar} || ' · ' || title FROM changed
  ) ${audit("event." + kind)}`;
}
