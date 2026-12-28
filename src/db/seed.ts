import { config } from "dotenv";
import { getDb, isDatabaseConfigured } from "./index";
import { events, listings, user } from "./schema";
import { SEED_EVENTS, SEED_LISTINGS } from "./seed-data";

config({ path: ".env.local" });
config({ path: ".env" });

async function seed() {
  if (!isDatabaseConfigured()) {
    console.error("Set DATABASE_URL in .env.local or .env before running db:seed.");
    process.exit(1);
  }

  const db = getDb();

  // Create a placeholder community member for initial sample posts
  const seedUsers = [
    { id: "demo-user-1", name: "سارة بن يوسف / Sarra", email: "sarra.seed@hometna.local" },
    { id: "demo-user-2", name: "كريم الطرابلسي / Karim", email: "karim.seed@hometna.local" },
    { id: "demo-user-3", name: "ريم المهيري / Rim", email: "rim.seed@hometna.local" },
    { id: "demo-user-4", name: "نبيل العبيدي / Nabil", email: "nabil.seed@hometna.local" },
    { id: "demo-user-5", name: "يوسف الجبالي / Youssef", email: "youssef.seed@hometna.local" },
    { id: "demo-user-6", name: "مريم الحاجي / Mariem", email: "mariem.seed@hometna.local" },
    { id: "demo-user-7", name: "حسام الغريبي / Houssem", email: "houssem.seed@hometna.local" },
  ];

  for (const u of seedUsers) {
    await db
      .insert(user)
      .values({
        id: u.id,
        name: u.name,
        email: u.email,
        emailVerified: true,
      })
      .onConflictDoNothing();
  }

  for (const item of SEED_LISTINGS) {
    await db
      .insert(listings)
      .values({
        id: item.id,
        type: item.type,
        title: item.title,
        description: item.description,
        category: item.category,
        area: item.area,
        condition: item.condition,
        status: item.status,
        imageUrl: item.imageUrl,
        contactInfo: item.contactInfo,
        userId: item.userId,
        createdAt: new Date(item.createdAt),
      })
      .onConflictDoNothing();
  }

  for (const ev of SEED_EVENTS) {
    await db
      .insert(events)
      .values({
        id: ev.id,
        title: ev.title,
        description: ev.description,
        status: "approved",
        startsAt: new Date(ev.startsAt),
        location: ev.location,
        area: ev.area,
        category: ev.category,
        rsvpUrl: ev.rsvpUrl,
        userId: ev.userId,
        createdAt: new Date(ev.createdAt),
      })
      .onConflictDoNothing();
  }

  console.log("Seeded Hometna Ottawa sample listings and events.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
