import { pgTable } from "drizzle-orm/pg-core";
import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb, isDatabaseConfigured } from "@/db";
import * as schema from "@/db/schema";

// Keep the auth adapter independent of optional profile columns.
const authUser = pgTable("user", schema.authUserColumns());

let authInstance: ReturnType<typeof createAuth> | null = null;

function createAuth() {
  return betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: {
        user: authUser,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL:
      process.env.BETTER_AUTH_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
    // The canonical URL is already trusted. Allow only this deployment's exact aliases.
    trustedOrigins: [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
      .filter((host): host is string => !!host && /^[a-z0-9-]+\.vercel\.app$/i.test(host))
      .map(host => `https://${host}`),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 8,
    },
    databaseHooks: {
      session: {
        create: {
          async before(session) {
            const [member] = await getDb().select({ suspended: schema.user.suspended })
              .from(schema.user).where(eq(schema.user.id, session.userId));
            if (!member || member.suspended) return false;
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export function getAuth() {
  if (!isDatabaseConfigured()) {
    return null;
  }
  if (!authInstance) {
    authInstance = createAuth();
  }
  return authInstance;
}
