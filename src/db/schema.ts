import { sql } from "drizzle-orm";
import {
  pgTable,
  integer,
  check,
  jsonb,
  primaryKey,
  unique,
  text,
  timestamp,
  boolean,
  index,
} from "drizzle-orm/pg-core";

export const appVisits = pgTable("app_visits", {
  id: text("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [index("app_visits_created_idx").on(table.createdAt)]);

/* -------------------------------------------------------------------------- */
/*  Better Auth Core Tables                                                   */
/* -------------------------------------------------------------------------- */

export const authUserColumns = () => ({
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  suspended: boolean("suspended").notNull().default(false),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const user = pgTable("user", {
  ...authUserColumns(),
  trusted: boolean("trusted").notNull().default(false),
  avatar: text("avatar"),
  bio: text("bio").notNull().default(""),
});

export const notificationPreferences = pgTable("notification_preferences", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  topics: text("topics").array().notNull(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/* -------------------------------------------------------------------------- */
/*  Hometna Ottawa Community Tables                                           */
/* -------------------------------------------------------------------------- */

export const listings = pgTable(
  "listings",
  {
    id: text("id").primaryKey(),
    type: text("type").notNull(), // "giveaway" | "request"
    title: text("title").notNull(),
    description: text("description").notNull(),
    category: text("category").notNull(),
    area: text("area").notNull(),
    condition: text("condition").notNull().default("gently_used"),
    status: text("status").notNull().default("available"), // "available" | "reserved" | "completed"
    hidden: boolean("hidden").notNull().default(false),
    featured: boolean("featured").notNull().default(false),
    imageUrl: text("image_url"),
    photos: text("photos").array().notNull().default([]),
    recipientId: text("recipient_id").references(() => user.id, { onDelete: "set null" }),
    contactInfo: text("contact_info").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("listings_type_status_idx").on(table.type, table.status),
    index("listings_user_idx").on(table.userId),
    index("listings_created_idx").on(table.createdAt),
  ]
);

export const events = pgTable(
  "events",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    status: text("status").notNull().default("pending"),
    featured: boolean("featured").notNull().default(false),
    startsAt: timestamp("starts_at").notNull(),
    location: text("location").notNull(),
    area: text("area").notNull().default("centretown"),
    category: text("category").notNull().default("community"),
    rsvpUrl: text("rsvp_url"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("events_starts_idx").on(table.startsAt),
    index("events_user_idx").on(table.userId),
  ]
);

export const moderationLog = pgTable("moderation_log", {
  id: text("id").primaryKey(),
  actorId: text("actor_id").notNull(),
  targetId: text("target_id").notNull(),
  action: text("action").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const favorites = pgTable("favorites", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  listingId: text("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, table => [primaryKey({ columns: [table.userId, table.listingId] })]);

export const reports = pgTable("listing_reports", {
  id: text("id").primaryKey(),
  reporterId: text("reporter_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  listingId: text("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  details: text("details").notNull().default(""),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, table => [
  unique().on(table.reporterId, table.listingId),
  index("listing_reports_status_idx").on(table.status, table.createdAt),
]);

export const announcements = pgTable("announcements", {
  id: text("id").primaryKey(),
  en: text("en").notNull(),
  ar: text("ar").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  en: text("en").notNull(),
  ar: text("ar").notNull(),
  seen: boolean("seen").notNull().default(false),
  announcementId: text("announcement_id").references(() => announcements.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, table => [index("notifications_user_idx").on(table.userId, table.createdAt)]);

export const pushSubscriptions = pgTable("push_subscriptions", {
  endpoint: text("endpoint").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  auth: text("auth").notNull(),
  p256dh: text("p256dh").notNull(),
  locale: text("locale").notNull(),
});

export const interests = pgTable("interests", {
  listingId: text("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
  memberId: text("member_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, table => [primaryKey({ columns: [table.listingId, table.memberId] })]);

export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  listingId: text("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
  memberId: text("member_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  fromOwner: boolean("from_owner").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, table => [index("messages_thread_idx").on(table.listingId, table.memberId, table.createdAt)]);

export const communityPosts = pgTable("community_posts", {
  id: text("id").primaryKey(),
  authorId: text("author_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  board: text("board").notNull(),
  category: text("category").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull().default(""),
  details: jsonb("details").$type<Record<string,string>>().notNull().default({}),
  photos: text("photos").array().notNull().default([]),
  status: text("status").notNull().default("pending"),
  expiresAt: timestamp("expires_at", {withTimezone:true}),
  createdAt: timestamp("created_at", {withTimezone:true}).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", {withTimezone:true}).notNull().defaultNow(),
}, table => [
  index("community_board_idx").on(table.board,table.status,table.createdAt),
  index("community_author_idx").on(table.authorId),
]);

export const communityReplies = pgTable("community_replies", {
  id: text("id").primaryKey(),
  postId: text("post_id").notNull().references(() => communityPosts.id, { onDelete: "cascade" }),
  authorId: text("author_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  // NULL is a public discussion comment. A private thread always has a non-owner participant.
  participantId: text("participant_id").references(() => user.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", {withTimezone:true}).notNull().defaultNow(),
}, table => [
  index("community_thread_idx").on(table.postId,table.participantId,table.createdAt),
  index("community_participant_idx").on(table.participantId),
]);

export const serviceReviews = pgTable("service_reviews", {
  id: text("id").primaryKey(),
  postId: text("post_id").notNull().references(()=>communityPosts.id,{onDelete:"cascade"}),
  reviewerId: text("reviewer_id").notNull().references(()=>user.id,{onDelete:"cascade"}),
  rating: integer("rating").notNull(),
  body: text("body").notNull(),
  response: text("response"),
  hidden: boolean("hidden").notNull().default(false),
  createdAt: timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
}, t=>[
  unique().on(t.postId,t.reviewerId),
  check("service_reviews_rating_check",sql`${t.rating} BETWEEN 1 AND 5`),
  check("service_reviews_body_check",sql`length(trim(${t.body})) BETWEEN 1 AND 1200`),
  index("service_reviews_feed").on(t.postId,t.hidden,t.createdAt),
]);

export const serviceReviewReports = pgTable("service_review_reports", {
  reviewId: text("review_id").notNull().references(()=>serviceReviews.id,{onDelete:"cascade"}),
  reporterId: text("reporter_id").notNull().references(()=>user.id,{onDelete:"cascade"}),
  reason: text("reason").notNull(),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
}, t=>[primaryKey({columns:[t.reviewId,t.reporterId]}),index("service_reports_queue").on(t.resolved,t.createdAt)]);

export const verifiedProviders = pgTable("verified_providers", {
  providerId: text("provider_id").primaryKey().references(()=>user.id,{onDelete:"cascade"}),
  createdAt: timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
});
