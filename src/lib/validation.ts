import { z } from "zod";

const categoryKeys = [
  "furniture",
  "winter_clothes",
  "kids_baby",
  "kitchen",
  "electronics",
  "books",
  "other",
] as const;

const areaKeys = [
  "centretown",
  "kanata",
  "barrhaven",
  "orleans",
  "nepean",
  "glebe",
  "alta_vista",
  "gatineau",
  "vanier", "gloucester", "riverside_south", "stittsville", "westboro", "hunt_club", "aylmer", "hull",
] as const;

const conditionKeys = ["new", "gently_used", "well_loved", "any"] as const;
const statusKeys = ["available", "reserved", "completed"] as const;
const eventCategoryKeys = ["community", "culture", "workshop", "family", "sports"] as const;

const listingFields = z.object({
  title: z.string().trim().min(3).max(120),
  category: z.enum(categoryKeys),
  area: z.enum(areaKeys),
  condition: z.enum(conditionKeys).default("gently_used"),
  contactInfo: z.string().trim().max(160).refine(v => !v || v.length >= 5).default(""),
  photos: z.array(z.string().max(512).url().startsWith("https://")).max(5).default([]),
  imageUrl: z
    .string()
    .trim()
    .url()
    .refine(
      (url) => url.startsWith("https://") || url.startsWith("http://"),
      "Invalid image URL"
    )
    .nullable()
    .optional(),
});

const description = z.string().trim().max(2000);
const giveaway = listingFields.extend({ type: z.literal("giveaway"), description: description.default("") });
const request = listingFields.extend({ type: z.literal("request"), description: description.min(10) });
export const createListingSchema = z.discriminatedUnion("type", [giveaway, request]);
const editable = { title: true, description: true } as const;
export const giveawayEdit = giveaway.pick(editable);
export const requestEdit = request.pick(editable);

export const updateListingStatusSchema = z.object({
  status: z.enum(statusKeys),
});

export const createEventSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().min(10).max(2500),
  startsAt: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date"),
  location: z.string().trim().min(3).max(200),
  area: z.enum(areaKeys),
  category: z.enum(eventCategoryKeys),
  rsvpUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .nullable()
    .transform((v) => v || null)
    .refine(v => !v || /^https?:\/\//i.test(v) && URL.canParse(v), "Use an HTTP or HTTPS link"),
});
