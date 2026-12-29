import { cache } from "react";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { communityPosts as posts, serviceReviews as reviews, verifiedProviders, user } from "@/db/schema";

// Keep existing service pages usable while the migration is pending.
export const reviewsReady = cache(async () => {
  if (!isDatabaseConfigured()) return false;
  const result=await getDb().execute(sql`SELECT to_regclass('public.service_reviews') IS NOT NULL
    AND to_regclass('public.service_review_reports') IS NOT NULL
    AND to_regclass('public.verified_providers') IS NOT NULL AS ready`);
  return result.rows[0]?.ready===true;
});

export type Reputation = { average:number; count:number; verified:boolean };
export async function reputations(ids:string[]) {
  const result=new Map<string,Reputation>();
  if(!ids.length || !await reviewsReady()) return result;
  const rows=await getDb().select({
    id:posts.id, count:sql<number>`count(${reviews.id})::int`,
    average:sql<number>`coalesce(round(avg(${reviews.rating}),1),0)::float8`,
    verified:sql<boolean>`${verifiedProviders.providerId} is not null`
  }).from(posts)
    .leftJoin(reviews,and(eq(posts.id,reviews.postId),eq(reviews.hidden,false)))
    .leftJoin(verifiedProviders,eq(verifiedProviders.providerId,posts.authorId))
    .where(and(eq(posts.board,"services"),inArray(posts.id,ids)))
    .groupBy(posts.id,verifiedProviders.providerId);
  for(const row of rows) result.set(row.id,row);
  return result;
}

export const reviewLimit=10;
export async function reviewFeed(post:string, viewer:string|undefined, admin:boolean, page:number) {
  const db=getDb();
  const [rows,eligibility]=await Promise.all([
    db.select({id:reviews.id,name:user.name,reviewer:reviews.reviewerId,body:reviews.body,
      rating:reviews.rating,response:reviews.response,hidden:reviews.hidden,date:reviews.createdAt,
      reported:sql<boolean>`exists(select 1 from service_review_reports rr where rr.review_id=${reviews.id} and rr.reporter_id=${viewer??null})`
    }).from(reviews).innerJoin(user,eq(user.id,reviews.reviewerId))
      .where(and(eq(reviews.postId,post),admin?undefined:eq(reviews.hidden,false)))
      .orderBy(desc(reviews.createdAt),reviews.id).limit(reviewLimit+1).offset((page-1)*reviewLimit),
    viewer?db.execute(sql`SELECT EXISTS(SELECT FROM community_replies WHERE post_id=${post}
      AND author_id=${viewer} AND participant_id=${viewer}) AS contacted,
      EXISTS(SELECT FROM service_reviews WHERE post_id=${post} AND reviewer_id=${viewer}) AS reviewed`):null,
  ]);
  return {rows,contacted:eligibility?.rows[0]?.contacted===true,reviewed:eligibility?.rows[0]?.reviewed===true};
}
