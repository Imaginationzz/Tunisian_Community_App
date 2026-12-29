import { sql } from "drizzle-orm";
import { z } from "zod";

const key = z.string().min(1).max(150);
const body = z.string().trim().min(1).max(1200);
const input = z.discriminatedUnion("action", [
  z.object({ action:z.literal("review"), id:key, rating:z.enum(["1","2","3","4","5"]), body }),
  z.object({ action:z.literal("reply"), id:key, body }),
  z.object({ action:z.literal("report"), id:key, reason:z.enum(["spam","abuse","misleading","privacy"]) }),
  z.object({ action:z.enum(["hide","restore","dismiss","verify","revoke"]), id:key }),
]);

// actor and admin come from the authenticated server session only.
export function reviewStatement(actor:string, admin:boolean, form:FormData) {
  const parsed=input.safeParse(Object.fromEntries(form));
  if (!actor || !parsed.success) return null;
  const data=parsed.data;
  const {action,id}=data;
  const active=sql`p.board='services' AND p.status='approved' AND (p.expires_at IS NULL OR p.expires_at>now())`;
  if(data.action==="review") return sql`
    INSERT INTO service_reviews(id,post_id,reviewer_id,rating,body)
    SELECT ${crypto.randomUUID()},p.id,${actor},${Number(data.rating)},${data.body}
    FROM community_posts p WHERE p.id=${id} AND ${active} AND p.author_id<>${actor}
    AND EXISTS (SELECT 1 FROM community_replies m WHERE m.post_id=p.id
      AND m.author_id=${actor} AND m.participant_id=${actor})
    ON CONFLICT DO NOTHING RETURNING id`;
  if(data.action==="reply") return sql`
    UPDATE service_reviews r SET response=${data.body} FROM community_posts p
    WHERE r.id=${id} AND p.id=r.post_id AND ${active} AND p.author_id=${actor}
      AND NOT r.hidden AND r.response IS NULL RETURNING r.id`;
  if(data.action==="report") return sql`
    INSERT INTO service_review_reports(review_id,reporter_id,reason)
    SELECT r.id,${actor},${data.reason} FROM service_reviews r JOIN community_posts p ON p.id=r.post_id
    WHERE r.id=${id} AND ${active} AND NOT r.hidden AND (r.reviewer_id<>${actor} OR r.response IS NOT NULL)
    ON CONFLICT DO NOTHING RETURNING review_id`;
  if(!admin) return null;
  let change;
  if(action==="verify") change=sql`
    INSERT INTO verified_providers(provider_id) SELECT p.author_id FROM community_posts p
    WHERE p.id=${id} AND ${active} AND p.author_id<>${actor}
    ON CONFLICT DO NOTHING RETURNING provider_id AS target`;
  else if(action==="revoke") change=sql`
    DELETE FROM verified_providers v USING community_posts p WHERE p.id=${id}
      AND p.board='services' AND p.author_id=v.provider_id RETURNING provider_id AS target`;
  else if(action==="dismiss") change=sql`
    UPDATE service_review_reports SET resolved=true WHERE review_id=${id} AND NOT resolved RETURNING review_id AS target`;
  else change=sql`
    UPDATE service_reviews SET hidden=${action==="hide"} WHERE id=${id} AND hidden<>${action==="hide"} RETURNING id AS target`;
  return sql`WITH changed AS (${change}), handled AS (
    UPDATE service_review_reports SET resolved=true WHERE ${action==="hide"} AND review_id IN (SELECT target FROM changed)
  ) INSERT INTO moderation_log(id,actor_id,target_id,action)
    SELECT ${crypto.randomUUID()},${actor},target,${"services."+action} FROM changed LIMIT 1 RETURNING id`;
}
