import { sql } from "drizzle-orm";

export type ConversationRow = {
  kind: "giveaway" | "request" | "community";
  item: string;
  member: string;
  title: string;
  board: string;
  name: string;
  mine: boolean;
  body: string;
  sent: string;
  id: string;
};

export const conversationPageSize = 20;

export function conversationQuery(viewer: string, page: number, filter: string, item: string, member: string, latestOnly=false) {
  if (!viewer) throw new Error("Sign in required");
  const detail = item && member;
  // Apply membership before grouping or selecting a thread, including for admins.
  const visible = sql`
    WITH visible AS (
      SELECT l.type AS kind, l.id AS item, m.member_id AS member, l.title, '' AS board,
        CASE WHEN l.user_id=${viewer} THEN m.member_id ELSE l.user_id END AS peer,
        m.from_owner=(l.user_id=${viewer}) AS mine, m.body, m.created_at AT TIME ZONE 'UTC' AS sent, m.id
      FROM messages m JOIN listings l ON l.id=m.listing_id
      WHERE NOT l.hidden AND (l.user_id=${viewer} OR m.member_id=${viewer})
      UNION ALL
      SELECT 'community', p.id, r.participant_id, p.title, p.board,
        CASE WHEN p.author_id=${viewer} THEN r.participant_id ELSE p.author_id END,
        r.author_id=${viewer}, r.body, r.created_at, r.id
      FROM community_replies r JOIN community_posts p ON p.id=r.post_id
      WHERE r.participant_id IS NOT NULL AND (p.author_id=${viewer} OR r.participant_id=${viewer})
        AND p.status='approved' AND (p.expires_at IS NULL OR p.expires_at>now())
    )`;
  if(latestOnly) return sql`${visible}
    SELECT id FROM visible WHERE true
      ${filter ? sql`AND kind=${filter}` : sql``}
      ${item ? sql`AND item=${item}` : sql``}
      ${member ? sql`AND member=${member}` : sql``}
    ORDER BY sent DESC,id DESC,kind LIMIT 1`;
  return sql`${visible}, selected AS (
      SELECT ${detail ? sql`*` : sql`DISTINCT ON (kind,item,member) *`}
      FROM visible
      WHERE true ${filter ? sql`AND kind=${filter}` : sql``}
        ${detail ? sql`AND item=${item} AND member=${member}` : sql``}
      ORDER BY kind,item,member,sent DESC,id DESC
    )
    SELECT s.*, u.name FROM selected s JOIN "user" u ON u.id=s.peer
    ORDER BY s.sent DESC,s.id DESC,s.kind
    LIMIT ${conversationPageSize+1} OFFSET ${(page-1)*conversationPageSize}
  `;
}
