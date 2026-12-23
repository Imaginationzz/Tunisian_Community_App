import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json(
      { error: "Database is not configured. Set DATABASE_URL to enable auth." },
      { status: 503 }
    );
  }
  const handlers = toNextJsHandler(auth);
  return handlers.GET(request);
}

export async function POST(request: Request) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json(
      { error: "Database is not configured. Set DATABASE_URL to enable auth." },
      { status: 503 }
    );
  }
  const handlers = toNextJsHandler(auth);
  return handlers.POST(request);
}
