import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/db";
import { appVisits } from "@/db/schema";

export async function POST(request: Request) {
  const id = z.uuidv4().safeParse(request.headers.get("x-hometna-visit"));
  if (!id.success || (request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin")
    return new Response(null, { status: 400 });
  if (!isDatabaseConfigured()) return new Response(null, { status: 503 });
  try {
    await getDb().insert(appVisits).values({ id: id.data }).onConflictDoNothing();
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
