import { z } from "zod";

export function isPushEndpoint(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port || url.hash) return false;
    return url.hostname === "fcm.googleapis.com" || url.hostname === "updates.push.services.mozilla.com"
      || url.hostname === "web.push.apple.com" || url.hostname.endsWith(".notify.windows.com");
  } catch { return false; }
}

export const subscriptionSchema = z.object({
  endpoint: z.string().max(2048).refine(isPushEndpoint),
  keys: z.object({
    auth: z.string().regex(/^[a-zA-Z0-9_-]{22}$/),
    p256dh: z.string().regex(/^[a-zA-Z0-9_-]{87}$/),
  }),
  locale: z.enum(["en", "ar", "fr"]),
});
