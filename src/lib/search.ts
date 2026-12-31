import { sql } from "drizzle-orm";
import { boardKeys } from "./boards";
import type { Topic } from "./topics";
export type Hit = { id:string; topic:Topic; title:string; place:string; description:string };
export const pageSize=20;
export function publicSearch(q:string, topic:Topic | "", page:number) {
  const term="%"+q.replace(/[!%_]/g,"!$&")+"%";
  return sql`WITH public_items AS (
    SELECT id, CASE type WHEN 'giveaway' THEN 'giveaways' ELSE 'requests' END AS topic,
      title,area AS place,description,category,created_at AT TIME ZONE 'UTC' AS posted
    FROM listings WHERE NOT hidden AND type IN ('giveaway','request')
    UNION ALL
    SELECT id,'events',title,location,description,category,created_at AT TIME ZONE 'UTC'
    FROM events WHERE status='approved'
    UNION ALL
    SELECT id,board,title,location,description,concat_ws(' ',category,details->>'businessName',
      details->>'address',details->>'employer',details->>'destination',details->>'languages'),created_at
    FROM community_posts WHERE status='approved' AND (expires_at IS NULL OR expires_at>now())
      AND board IN (${sql.join(boardKeys.map(key=>sql`${key}`),sql`,`)})
  ) SELECT id, topic, title, place, left(description,180) AS description FROM public_items
    WHERE concat_ws(' ',title,place,description,category,topic) ILIKE ${term} ESCAPE '!'
      ${topic ? sql`AND topic=${topic}` : sql``}
    ORDER BY (title ILIKE ${term} ESCAPE '!') DESC, posted DESC, topic,id
    LIMIT ${pageSize+1} OFFSET ${(page-1)*pageSize}`;
}
