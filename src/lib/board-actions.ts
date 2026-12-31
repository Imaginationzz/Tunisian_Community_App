"use server";

import { notifyAdmins } from "@/lib/admin-notifications";
import { notifyPublication } from "./publication";
import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { getDb } from "@/db";
import { communityPosts as posts } from "@/db/schema";
import { getServerSession } from "./session";
import { roleFor } from "./roles";
import { parsePost } from "./board-validation";

export async function savePost(form:FormData) {
  const actor = (await getServerSession())?.user.id;
  if (!actor) return null;
  const input = parsePost(form,actor);
  if (!input) return null;
  const id = form.get("id");
  const db = getDb();
  const status = roleFor(actor) === "admin" ? "approved" : "pending";
  const data = { ...input,status, updatedAt:new Date() };
  const [saved] = typeof id === "string" && id
    ? await db.update(posts).set(data).where(and(eq(posts.id,id),eq(posts.authorId,actor),
      eq(posts.board,input.board),ne(posts.status,"closed"))).returning({id:posts.id})
    : await db.insert(posts).values({ ...data,id:crypto.randomUUID(),authorId:actor }).returning({id:posts.id});
  if (!saved) return null;
  if (status === "pending") await notifyAdmins("review-post", saved.id, input.title);
  else if (!id) notifyPublication(input.board, saved.id);
  revalidateTag("public-boards");
  revalidatePath("/[lang]", "layout");
  return saved.id;
}

export async function boardAction(form:FormData) {
  const actor = (await getServerSession())?.user.id;
  const id = form.get("id");
  const action = form.get("action");
  if (!actor || typeof id !== "string" || !id) return false;
  const admin = roleFor(actor) === "admin";
  const db = getDb();
  if (action === "comment" || action === "message") {
    const raw = form.get("body");
    const body = typeof raw === "string" ? raw.trim() : "";
    if (!body || body.length > 1500) return false;
    const isPublic = action === "comment";
    const participant = isPublic ? null : form.get("participant");
    if (!isPublic && (typeof participant !== "string" || !participant)) return false;
    // Only the author can reply to an existing member thread. Other members
    // may initiate a private thread only under their own session ID.
    const audience = isPublic ? sql`p.board='discussions'`
      : sql`p.author_id <> ${participant} AND (${participant}::text=${actor} OR
        (p.author_id=${actor} AND EXISTS (SELECT FROM community_replies r WHERE
          r.post_id=p.id AND r.participant_id=${participant})))`;
    const result = await db.execute(sql`WITH sent AS (
      INSERT INTO community_replies(id,post_id,author_id,participant_id,body)
      SELECT ${crypto.randomUUID()},p.id,${actor},${participant},${body} FROM community_posts p
      WHERE p.id=${id} AND p.status='approved' AND (p.expires_at IS NULL OR p.expires_at>now())
        AND ${audience} RETURNING post_id,participant_id
    ), alerted AS (
      INSERT INTO notifications(id,user_id,en,ar)
      SELECT ${crypto.randomUUID()},CASE WHEN p.author_id=${actor} THEN s.participant_id ELSE p.author_id END,
        ${isPublic ? "New comment" : "New private message"} || ' · ' || p.title,
        ${isPublic ? "تعليق جديد" : "رسالة خاصة جديدة"} || ' · ' || p.title
      FROM sent s JOIN community_posts p ON p.id=s.post_id
      WHERE p.author_id<>${actor} OR s.participant_id IS NOT NULL
    ) SELECT post_id FROM sent`);
    if (!result.rows.length) return false;
  } else if (action === "removeComment") {
    const result = await db.execute(sql`WITH removed AS (
      DELETE FROM community_replies WHERE id=${id} AND participant_id IS NULL
        AND (author_id=${actor} OR ${admin}) RETURNING id
    ) INSERT INTO moderation_log(id,actor_id,target_id,action)
      SELECT ${crypto.randomUUID()},${actor},id,'community.removeComment' FROM removed RETURNING id`);
    if (!result.rows.length) return false;
  } else {
    if (!admin && action !== "close") return false;
    if (action !== "approve" && action !== "reject" && action !== "close") return false;
    const [status,en,ar] = {
      approve:["approved","Post approved","تم قبول المنشور"],
      reject:["rejected","Post rejected","تم رفض المنشور"],
      close:["closed","Post closed","تم إغلاق المنشور"],
    }[action];
    const condition = action === "close" ? sql`status<>'closed' AND (author_id=${actor} OR ${admin})`
      : sql`status='pending' AND (expires_at IS NULL OR expires_at>now())`;
    const result = await db.execute(sql`WITH changed AS (
      UPDATE community_posts SET status=${status},updated_at=now() WHERE id=${id} AND ${condition}
      AND date_trunc('milliseconds',updated_at)=${String(form.get("revision"))}::timestamptz RETURNING id,author_id,title
    ), alerted AS (
      INSERT INTO notifications(id,user_id,en,ar)
      SELECT ${crypto.randomUUID()},author_id,${en} || ' · ' || title,${ar} || ' · ' || title
      FROM changed WHERE author_id<>${actor}
    ) INSERT INTO moderation_log(id,actor_id,target_id,action)
      SELECT ${crypto.randomUUID()},${actor},id,${"community."+action} FROM changed RETURNING id`);
    if (!result.rows.length) return false;
  }
  if (action === "approve") notifyPublication("community", id);
  revalidateTag("public-boards");
  revalidatePath("/[lang]","layout");
  return true;
}
