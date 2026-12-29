import { revalidateTag } from "next/cache";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { listings } from "@/db/schema";
import { getListingById } from "@/lib/queries";
import { getServerSession } from "@/lib/session";
import { updateListingStatusSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const result = await getListingById(id);
  if (!result.item) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  return NextResponse.json(result);
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  }

  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateListingStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const { id } = await context.params;
  const db = getDb();

  const updated = await db
    .update(listings)
    .set({ status: parsed.data.status, ...(parsed.data.status === "available" && { recipientId: null }), ...(parsed.data.status !== "available" && { featured: false }), updatedAt: new Date() })
    .where(and(eq(listings.id, id), eq(listings.userId, session.user.id), eq(listings.hidden, false)))
    .returning({ id: listings.id, status: listings.status });

  if (updated.length === 0) {
    return NextResponse.json({ error: "Listing not found or forbidden" }, { status: 404 });
  }

  revalidateTag("public-listings");
  return NextResponse.json(updated[0]);
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  }

  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();

  const deleted = await db
    .delete(listings)
    .where(and(eq(listings.id, id), eq(listings.userId, session.user.id), eq(listings.hidden, false)))
    .returning({ id: listings.id });

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Listing not found or forbidden" }, { status: 404 });
  }

  revalidateTag("public-listings");
  return NextResponse.json({ deleted: true });
}
