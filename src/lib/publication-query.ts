import { sql } from "drizzle-orm";
import { defaults, topicName, type Topic } from "./topics";

export function publicationQuery(kind:Topic,id:string,ready:boolean) {
  const fallback=defaults.includes(kind);
  if(!ready && !fallback) return;
  const event = kind === "events";
  const giveaway = kind === "giveaways";
  const source = event
    ? sql`SELECT user_id,title FROM public.events WHERE id=${id} AND status='approved'`
    : giveaway || kind==="requests" ? sql`SELECT user_id,title FROM public.listings WHERE id=${id} AND type=${giveaway?"giveaway":"request"} AND NOT hidden AND status='available'`
    : sql`SELECT author_id AS user_id,title FROM community_posts WHERE id=${id} AND board=${kind}
        AND status='approved' AND (expires_at IS NULL OR expires_at>now())`;
  const prefix = kind + ":" + id + ":";
  return sql`
    INSERT INTO public.notifications(id,user_id,en,ar)
    SELECT ${prefix} || u.id, u.id,
      ${event ? "New event · " : giveaway ? "New giveaway · " : topicName(kind,"en")+" · "} || p.title,
      ${event ? "فعالية جديدة · " : giveaway ? "هدية جديدة · " : topicName(kind,"ar")+" · "} || p.title
    FROM (${source}) p JOIN public."user" u ON u.id <> p.user_id
    ${ready?sql`LEFT JOIN notification_preferences pref ON pref.user_id=u.id`:sql``}
    WHERE NOT u.suspended
    ${ready?sql`AND coalesce(${kind}=ANY(pref.topics),${fallback}::boolean)`:sql``}
    ON CONFLICT (id) DO NOTHING RETURNING user_id`;
}
