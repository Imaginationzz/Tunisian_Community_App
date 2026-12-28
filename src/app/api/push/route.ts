import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { pushSubscriptions } from "@/db/schema";
import { subscriptionSchema } from "@/lib/push-data";
import { pushKey } from "@/lib/push";
import { getServerSession } from "@/lib/session";

async function handle(request: Request) {
  if (request.headers.get("x-hometna-push") !== "1") return new Response(null, { status: 403 });
  const session = await getServerSession();
  if (!session?.user.id) return new Response(null, { status: 401 });
  const userId = session.user.id;
  const parsed = subscriptionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const { endpoint, keys, locale } = parsed.data;
  const db = getDb();
  const own = and(eq(pushSubscriptions.userId, userId), eq(pushSubscriptions.endpoint, endpoint));
  if (request.method === "DELETE") {
    await db.delete(pushSubscriptions).where(own);
  } else if (request.method === "PUT") {
    return Response.json({ enabled: Boolean(await db.$count(pushSubscriptions, own)) });
  } else {
    if (!pushKey()) return new Response(null, { status: 503 });
    const values = { userId, ...keys, locale };
    await db.insert(pushSubscriptions).values({ endpoint, ...values })
      .onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: values });
  }
  return new Response(null, { status: 204 });
}

export { handle as POST, handle as DELETE, handle as PUT };
