import { unstable_cache } from "next/cache";
import { gte, and, asc, desc, eq, ilike, or } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { events, listings, user, favorites } from "@/db/schema";
import {
  SEED_EVENTS,
  SEED_LISTINGS,
  type PublicEvent,
  type PublicListing,
} from "@/db/seed-data";
import type {
  AreaKey,
  CategoryKey,
  ConditionKey,
  EventCategory,
  ListingStatus,
  ListingType,
} from "./constants";

export interface ListingFilters {
  type: ListingType;
  q?: string;
  category?: string;
  area?: string;
  status?: string;
  limit?: number;
}

export function mapListingRow(row: {
  id: string;
  type: string;
  title: string;
  description: string;
  category: string;
  area: string;
  condition: string;
  status: string;
  featured?: boolean;
  photos?: string[];
  imageUrl: string | null;
  contactInfo: string;
  userId: string;
  authorName: string | null;
  createdAt: Date;
}): PublicListing {
  return {
    id: row.id,
    type: row.type as ListingType,
    title: row.title,
    description: row.description,
    category: row.category as CategoryKey,
    area: row.area as AreaKey,
    condition: row.condition as ConditionKey,
    status: row.status as ListingStatus,
    featured: row.featured && row.status === "available",
    photos: row.photos,
    imageUrl: row.imageUrl,
    contactInfo: row.contactInfo,
    userId: row.userId,
    authorName: row.authorName ?? "Community Member",
    createdAt: row.createdAt.toISOString(),
  };
}

function mapEventRow(row: {
  id: string;
  title: string;
  description: string;
  startsAt: Date;
  location: string;
  area: string;
  category: string;
  rsvpUrl: string | null;
  userId: string;
  status: string;
  featured: boolean;
  organizerName: string | null;
  createdAt: Date;
}): PublicEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startsAt: row.startsAt.toISOString(),
    location: row.location,
    area: row.area as AreaKey,
    category: row.category as EventCategory,
    rsvpUrl: row.rsvpUrl,
    userId: row.userId,
    status: row.status,
    featured: row.featured,
    organizerName: row.organizerName ?? "Community Member",
    createdAt: row.createdAt.toISOString(),
  };
}

const publicListings = unstable_cache(
  async (type: ListingType, limit?: number) => queryListings({ type, limit }),
  ["public-listings-v1"], { tags: ["public-listings"], revalidate: 30 }
);

export function getListings(filters: ListingFilters) {
  const { type, limit, q, category, area, status } = filters;
  if (isDatabaseConfigured() && !q && [category, area, status].every(v => !v || v === "all")
      && (limit === undefined || limit === 3)) {
    return publicListings(type, limit);
  }
  return queryListings(filters);
}

async function queryListings(filters: ListingFilters): Promise<{
  items: PublicListing[];
  isDemo: boolean;
}> {
  if (!isDatabaseConfigured()) {
    let items = SEED_LISTINGS.filter((item) => item.type === filters.type);
    if (filters.category && filters.category !== "all") {
      items = items.filter((item) => item.category === filters.category);
    }
    if (filters.area && filters.area !== "all") {
      items = items.filter((item) => item.area === filters.area);
    }
    if (filters.status && filters.status !== "all") {
      items = items.filter((item) => item.status === filters.status);
    }
    if (filters.q && filters.q.trim()) {
      const q = filters.q.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }
    if (filters.limit) {
      items = items.slice(0, filters.limit);
    }
    return { items, isDemo: true };
  }

  const db = getDb();
  const conditions = [eq(listings.type, filters.type), eq(listings.hidden, false)];

  if (filters.category && filters.category !== "all") {
    conditions.push(eq(listings.category, filters.category));
  }
  if (filters.area && filters.area !== "all") {
    conditions.push(eq(listings.area, filters.area));
  }
  if (filters.status && filters.status !== "all") {
    conditions.push(eq(listings.status, filters.status));
  }
  if (filters.q && filters.q.trim()) {
    const pattern = `%${filters.q.trim()}%`;
    conditions.push(or(ilike(listings.title, pattern), ilike(listings.description, pattern))!);
  }

  const baseQuery = db
    .select({
      id: listings.id,
      type: listings.type,
      title: listings.title,
      description: listings.description,
      category: listings.category,
      area: listings.area,
      condition: listings.condition,
      status: listings.status,
      featured: listings.featured,
      imageUrl: listings.imageUrl,
      contactInfo: listings.contactInfo,
      userId: listings.userId,
      authorName: user.name,
      createdAt: listings.createdAt,
    })
    .from(listings)
    .leftJoin(user, eq(listings.userId, user.id))
    .where(and(...conditions))
    .orderBy(desc(and(eq(listings.featured, true), eq(listings.status, "available"))!), desc(listings.createdAt));

  const rows = filters.limit ? await baseQuery.limit(filters.limit) : await baseQuery;
  return { items: rows.map(mapListingRow), isDemo: false };
}

export async function getListingById(id: string): Promise<{
  item: PublicListing | null;
  isDemo: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return {
      item: SEED_LISTINGS.find((l) => l.id === id) ?? null,
      isDemo: true,
    };
  }

  const db = getDb();
  const [row] = await db
    .select({
      photos: listings.photos,
      id: listings.id,
      type: listings.type,
      title: listings.title,
      description: listings.description,
      category: listings.category,
      area: listings.area,
      condition: listings.condition,
      status: listings.status,
      featured: listings.featured,
      imageUrl: listings.imageUrl,
      contactInfo: listings.contactInfo,
      userId: listings.userId,
      authorName: user.name,
      createdAt: listings.createdAt,
    })
    .from(listings)
    .leftJoin(user, eq(listings.userId, user.id))
    .where(and(eq(listings.id, id), eq(listings.hidden, false)))
    .limit(1);

  return { item: row ? mapListingRow(row) : null, isDemo: false };
}

export async function getEvents(limit?: number): Promise<{
  items: PublicEvent[];
  isDemo: boolean;
}> {
  if (!isDatabaseConfigured()) {
    const sorted = [...SEED_EVENTS].sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    );
    return { items: limit ? sorted.slice(0, limit) : sorted, isDemo: true };
  }

  const db = getDb();
  const baseQuery = db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startsAt: events.startsAt,
      location: events.location,
      area: events.area,
      category: events.category,
      rsvpUrl: events.rsvpUrl,
      userId: events.userId,
      organizerName: user.name, status: events.status, featured: events.featured,
      createdAt: events.createdAt,
    })
    .from(events)
    .leftJoin(user, eq(events.userId, user.id))
    .where(and(eq(events.status, "approved"), limit ? gte(events.startsAt, new Date()) : undefined))
    .orderBy(desc(gte(events.startsAt, new Date())), desc(events.featured), asc(events.startsAt));

  const rows = limit ? await baseQuery.limit(limit) : await baseQuery;
  return { items: rows.map(mapEventRow), isDemo: false };
}

export async function getEventById(id: string): Promise<{
  item: PublicEvent | null;
  isDemo: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return {
      item: SEED_EVENTS.find((e) => e.id === id) ?? null,
      isDemo: true,
    };
  }

  const db = getDb();
  const [row] = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startsAt: events.startsAt,
      location: events.location,
      area: events.area,
      category: events.category,
      rsvpUrl: events.rsvpUrl,
      userId: events.userId,
      organizerName: user.name, status: events.status, featured: events.featured,
      createdAt: events.createdAt,
    })
    .from(events)
    .leftJoin(user, eq(events.userId, user.id))
    .where(and(eq(events.id, id), eq(events.status, "approved")))
    .limit(1);

  return { item: row ? mapEventRow(row) : null, isDemo: false };
}

export async function getUserPosts(userId: string): Promise<{
  listings: PublicListing[];
  events: PublicEvent[];
}> {
  if (!isDatabaseConfigured()) {
    return { listings: [], events: [] };
  }

  const db = getDb();

  const [listingRows, eventRows] = await Promise.all([
    db
      .select({
        id: listings.id,
        type: listings.type,
        title: listings.title,
        description: listings.description,
        category: listings.category,
        area: listings.area,
        condition: listings.condition,
        status: listings.status,
        featured: listings.featured,
        imageUrl: listings.imageUrl,
        contactInfo: listings.contactInfo,
        userId: listings.userId,
        authorName: user.name,
        createdAt: listings.createdAt,
      })
      .from(listings)
      .leftJoin(user, eq(listings.userId, user.id))
      .where(and(eq(listings.userId, userId), eq(listings.hidden, false)))
      .orderBy(desc(listings.createdAt)),
    db
      .select({
        id: events.id,
        title: events.title,
        description: events.description,
        startsAt: events.startsAt,
        location: events.location,
        area: events.area,
        category: events.category,
        rsvpUrl: events.rsvpUrl,
        userId: events.userId,
        organizerName: user.name, status: events.status, featured: events.featured,
        createdAt: events.createdAt,
      })
      .from(events)
      .leftJoin(user, eq(events.userId, user.id))
      .where(eq(events.userId, userId))
      .orderBy(desc(events.startsAt)),
  ]);

  return {
    listings: listingRows.map(mapListingRow),
    events: eventRows.map(mapEventRow),
  };
}

export async function getFavorites(userId: string) {
  const rows = await getDb().select({ item: listings, authorName: user.name })
    .from(favorites)
    .innerJoin(listings, eq(listings.id, favorites.listingId))
    .innerJoin(user, eq(user.id, listings.userId))
    .where(and(eq(favorites.userId, userId), eq(listings.hidden, false)))
    .orderBy(desc(favorites.createdAt));
  return rows.map(({ item, authorName }) => mapListingRow({ ...item, authorName }));
}
