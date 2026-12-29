import sharp from "sharp";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { profileSchema } from "@/lib/community";
import { getServerSession } from "@/lib/session";

export async function POST(request: Request) {
  if (request.headers.get("x-profile-update") !== "1") return new Response(null, { status: 403 });
  const session = await getServerSession();
  if (!session?.user.id) return new Response(null, { status: 401 });
  const form = await request.formData();
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return new Response(null, { status: 400 });
  const photo = form.get("photo");
  let avatar: string | null | undefined = form.has("remove") ? null : undefined;
  if (photo instanceof File && photo.size) {
    if (photo.size > 4 * 1024 * 1024) return new Response(null, { status: 413 });
    try {
      const image = sharp(Buffer.from(await photo.arrayBuffer()), { limitInputPixels: 25_000_000 });
      const metadata = await image.metadata();
      if (!["jpeg", "png", "webp"].includes(metadata.format)) throw new Error("Unsupported format");
      const bytes = await image.rotate().resize(160, 160).webp({ quality: 80 }).toBuffer();
      avatar = "data:image/webp;base64," + bytes.toString("base64");
    } catch {
      return new Response(null, { status: 415 });
    }
  }
  await getDb().update(user).set({ ...parsed.data, avatar, updatedAt: new Date() })
    .where(eq(user.id, session.user.id));
  revalidateTag("public-listings");
  revalidateTag("public-boards");
  revalidatePath("/[lang]", "layout");
  return new Response(null, { status: 204 });
}
