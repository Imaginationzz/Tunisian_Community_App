import { sql } from "drizzle-orm";
import { z } from "zod";

const id = z.string().min(1).max(255);
const command = z.object({
  listing: id, member: id, action: z.enum(["join", "leave", "choose", "message"]),
  body: z.string().trim().max(1200).optional(),
});

// A thread belongs to one listing and one non-owner participant.
export function exchangeStatement(actor: string | undefined, form: FormData) {
  const parsed = command.safeParse(Object.fromEntries(form));
  if (!actor || !parsed.success) return null;
  const { listing, member, action, body } = parsed.data;
  const visible = sql`l.id=${listing} AND NOT l.hidden AND l.user_id<>${member}`;
  const available = sql`${visible} AND l.type='giveaway' AND l.status='available'`;
  const interested = sql`EXISTS (SELECT 1 FROM public.interests i JOIN public."user" u
    ON u.id=i.member_id WHERE i.listing_id=l.id AND i.member_id=${member} AND NOT u.suspended)`;
  let change;
  if (action === "choose") {
    change = sql`UPDATE public.listings l SET recipient_id=${member},status='reserved',
      featured=false,updated_at=now() WHERE ${available} AND l.user_id=${actor}
      AND ${interested} RETURNING l.id`;
  } else if (action === "message") {
    if (!body) return null;
    change = sql`INSERT INTO public.messages(id,listing_id,member_id,from_owner,body)
      SELECT ${crypto.randomUUID()},l.id,${member},l.user_id=${actor},${body}
      FROM public.listings l WHERE ${visible}
      AND (${actor}::text=${member} OR (l.user_id=${actor} AND
        (${interested} OR EXISTS (SELECT FROM public.messages m WHERE m.listing_id=l.id AND m.member_id=${member}))))
      RETURNING listing_id AS id`;
  } else {
    if (member !== actor) return null;
    change = action === "join" ? sql`INSERT INTO public.interests(listing_id,member_id)
      SELECT l.id,${member} FROM public.listings l WHERE ${available}
      ON CONFLICT DO NOTHING RETURNING listing_id AS id`
      : sql`DELETE FROM public.interests i USING public.listings l WHERE
        ${visible} AND i.listing_id=l.id AND i.member_id=${member}
        AND l.recipient_id IS DISTINCT FROM ${member} RETURNING l.id`;
  }
  const [en,ar] = {
    choose: ["Reserved for you", "تم الحجز لك"],
    join: ["Someone is interested", "هناك عضو مهتم"],
    leave: ["Interest withdrawn", "تراجع عضو عن طلبه"],
    message: ["New private message", "رسالة خاصة جديدة"],
  }[action];
  return sql`WITH changed AS (${change})
    INSERT INTO public.notifications(id,user_id,en,ar)
    SELECT ${crypto.randomUUID()}, CASE WHEN l.user_id=${actor} THEN ${member} ELSE l.user_id END,
      ${en} || ' · ' || l.title, ${ar} || ' · ' || l.title
    FROM public.listings l JOIN changed c ON c.id=l.id RETURNING id`;
}
