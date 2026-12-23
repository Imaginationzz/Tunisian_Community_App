import crypto from "crypto";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { listings } from "@/db/schema";
import { getListings } from "@/lib/queries";
import { getServerSession } from "@/lib/session";
import { createListingSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const typeParam = searchParams.get("type");
  const type = typeParam === "request" ? "request" : "giveaway";

  const result = await getListings({
    type,
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    area: searchParams.get("area") ?? undefined,
    status: searchParams.get("status") ?? undefined,
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured." },
      { status: 503 }
    );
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

  const parsed = createListingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const db = getDb();
  const id = crypto.randomUUID();
  const data = parsed.data;

  await db.insert(listings).values({
    id,
    type: data.type,
    title: data.title,
    description: data.description,
    category: data.category,
    area: data.area,
    condition: data.type === "request" ? "any" : data.condition,
    status: "available",
    imageUrl: data.imageUrl ?? null,
    contactInfo: data.contactInfo,
    userId: session.user.id,
  });

  return NextResponse.json({ id, type: data.type }, { status: 201 });
}
