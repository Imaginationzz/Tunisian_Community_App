export function adminIds() {
  return (process.env.ADMIN_USER_IDS ?? "").split(",").map(id => id.trim()).filter(Boolean);
}

// Only pass the user ID from a server-verified Better Auth session.
export function roleFor(userId?: string | null): "guest" | "user" | "admin" {
  if (!userId?.trim()) return "guest";
  return adminIds().includes(userId) ? "admin" : "user";
}
