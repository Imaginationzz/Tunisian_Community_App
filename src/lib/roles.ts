// Only pass the user ID from a server-verified Better Auth session.
export function roleFor(userId?: string | null): "guest" | "user" | "admin" {
  if (!userId?.trim()) return "guest";
  const admins = process.env.ADMIN_USER_IDS?.split(",").map(id => id.trim());
  return admins?.includes(userId) ? "admin" : "user";
}
