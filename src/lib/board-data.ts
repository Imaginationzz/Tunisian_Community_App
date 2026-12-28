import { and, desc, eq, gt, ilike, isNull, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { communityPosts as posts, communityReplies as replies, user } from "@/db/schema";
import { roleFor } from "./roles";
import { isBoard } from "./boards";

export type Post = typeof posts.$inferSelect;
export const pageSize = 12;
export const active = () => and(eq(posts.status,"approved"),or(isNull(posts.expiresAt),gt(posts.expiresAt,new Date())));
export const expired = (post: Post) => Boolean(post.expiresAt && post.expiresAt <= new Date());
export function canRead(post: Post, viewer?: string) {
  return post.authorId === viewer || roleFor(viewer) === "admin" || (post.status === "approved" && !expired(post));
}
export async function readPost(id: string, viewer?: string) {
  const [row] = await getDb().select({post: posts, name:user.name, trusted:user.trusted}).from(posts)
    .innerJoin(user,eq(posts.authorId,user.id)).where(eq(posts.id,id));
  return row && canRead(row.post,viewer) ? row : null;
}

export type Search = Record<string,string|string[]|undefined>;
export const param = (q: Search, key: string) => typeof q[key] === "string" ? q[key].trim().slice(0,120) : "";
const pattern = (value:string) => "%" + value.replace(/[\\%_]/g,"\\$&") + "%";

export async function browse(q:Search, page:number, scope:"public"|"mine"|"admin"|"inbox", viewer?:string) {
  if (scope !== "public" && !viewer || scope === "admin" && roleFor(viewer)!=="admin") return [];
  const board = param(q,"board");
  const search = param(q,"q");
  const area = param(q,"area");
  const category = param(q,"category");
  const intent = param(q,"intent");
  const status = param(q,"status");
  const max = param(q,"max");
  const db = getDb();
  const conditions = [
    scope === "public" ? active() : undefined,
    scope === "mine" ? eq(posts.authorId,viewer!) : undefined,
    scope === "inbox" ? and(active(),sql`exists (select 1 from community_replies r where r.post_id=${posts.id}
      and r.participant_id is not null and (r.participant_id=${viewer} or ${posts.authorId}=${viewer}))`) : undefined,
    scope === "admin" && status ? eq(posts.status,status) : undefined,
    isBoard(board) ? eq(posts.board,board) : undefined,
    category ? eq(posts.category,category) : undefined,
    area ? ilike(posts.location,pattern(area)) : undefined,
    search ? or(ilike(posts.title,pattern(search)),ilike(posts.description,pattern(search)),
      sql`${posts.details}::text ILIKE ${pattern(search)}`) : undefined,
    board === "housing" && intent ? sql`${posts.details}->>'intent' = ${intent}` : undefined,
    board === "housing" && /^\d{1,6}$/.test(max) ? sql`(${posts.details}->>'rent')::numeric <= ${Number(max)}` : undefined,
  ];
  return db.select({post:posts, name:user.name}).from(posts).innerJoin(user,eq(posts.authorId,user.id))
    .where(and(...conditions))
    .orderBy(scope === "admin" ? desc(eq(posts.status,"pending")) : board === "rides" || board === "travel"
      ? posts.expiresAt : desc(posts.createdAt),desc(posts.createdAt),posts.id)
    .limit(pageSize+1).offset((page-1)*pageSize);
}

export async function readReplies(post:Post, viewer?:string) {
  if (!canRead(post,viewer)) return [];
  const publicComments = post.board === "discussions" ? isNull(replies.participantId) : undefined;
  const privateThread = viewer ? (post.authorId === viewer ? sql`${replies.participantId} IS NOT NULL`
    : eq(replies.participantId,viewer)) : undefined;
  if (!publicComments && !privateThread) return [];
  return getDb().select({reply:replies,name:user.name}).from(replies)
    .innerJoin(user,eq(user.id,replies.authorId))
    .where(and(eq(replies.postId,post.id),or(publicComments,privateThread)))
    .orderBy(replies.createdAt,replies.id);
}
