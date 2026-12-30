import { notifyAdmins } from "@/lib/admin-notifications";
import { notifyPublication } from "@/lib/publication";
import { roleFor } from "@/lib/roles";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { events } from "@/db/schema";
import { getEvents } from "@/lib/queries";
import { getServerSession } from "@/lib/session";
import { createEventSchema } from "@/lib/validation";

export async function GET() {
  const result = await getEvents();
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

  const parsed = createEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const db = getDb();
  const id = crypto.randomUUID();
  const data = parsed.data;

  const status = roleFor(session.user.id) === "admin" ? "approved" : "pending";
  await db.insert(events).values({
    status,
    id,
    title: data.title,
    description: data.description,
    startsAt: new Date(data.startsAt),
    location: data.location,
    area: data.area,
    category: data.category,
    rsvpUrl: data.rsvpUrl ?? null,
    userId: session.user.id,
  });

  if (status === "approved") notifyPublication("events", id);
  else await notifyAdmins("review-event", id, data.title);
  return NextResponse.json({ id, status }, { status: 201 });
}
