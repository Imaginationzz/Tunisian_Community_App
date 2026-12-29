export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({
    version: process.env.NEXT_PUBLIC_APP_VERSION,
    release: process.env.NEXT_PUBLIC_RELEASE_ID,
  }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
