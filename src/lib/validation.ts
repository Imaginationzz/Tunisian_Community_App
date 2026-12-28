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
] as const;

const conditionKeys = ["new", "gently_used", "well_loved", "any"] as const;
const statusKeys = ["available", "reserved", "completed"] as const;
const eventCategoryKeys = ["community", "culture", "workshop", "family", "sports"] as const;

export const createListingSchema = z.object({
  type: z.enum(["giveaway", "request"]),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  category: z.enum(categoryKeys),
  area: z.enum(areaKeys),
  condition: z.enum(conditionKeys).default("gently_used"),
  contactInfo: z.string().trim().min(5).max(160),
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
