import { z } from "zod";
import {
  adminSlugSchema,
  optionalHttpUrlSchema,
  optionalIsoDateTimeSchema,
  optionalNonnegativeNumberSchema,
  paginationSchema,
  slugSchema,
  typedTokenSchema,
} from "@/lib/validation/common";

export const EVENT_SEO_TITLE_MAX = 180;
export const EVENT_SEO_DESCRIPTION_MAX = 2000;

export const EVENT_LISTING_SEGMENTS = [
  "past",
  "featured",
  "upcoming",
] as const;

export const EVENT_STATUSES = [
  "draft",
  "pending_verification",
  "verified",
  "published",
  "postponed",
  "cancelled",
  "completed",
  "archived",
] as const;

export const eventStatusSchema = typedTokenSchema(EVENT_STATUSES);

export const publicEventQuerySchema = paginationSchema.extend({
  q: z.string().trim().max(120).optional(),
  country: slugSchema.optional(),
  region: slugSchema.optional(),
  city: slugSchema.optional(),
  category: slugSchema.optional(),
  when: z.enum(["upcoming", "past", "featured"]).optional(),
  sort: z.enum(["date", "recent"]).default("date"),
});

export const adminEventWriteSchema = z.object({
  slug: adminSlugSchema,
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(8000).optional().nullable(),
  status: eventStatusSchema.default("draft"),
  listingSegment: z.enum(EVENT_LISTING_SEGMENTS).default("upcoming"),
  isFeatured: z.boolean().optional(),
  countryId: z.uuid().optional().nullable(),
  regionId: z.uuid().optional().nullable(),
  cityId: z.uuid().optional().nullable(),
  venueId: z.uuid().optional().nullable(),
  organizerId: z.uuid().optional().nullable(),
  country: z.string().trim().max(120).optional().nullable(),
  region: z.string().trim().max(120).optional().nullable(),
  city: z.string().trim().max(120).optional().nullable(),
  venue: z.string().trim().max(160).optional().nullable(),
  organizer: z.string().trim().max(160).optional().nullable(),
  organizers: z
    .array(z.string().trim().max(160))
    .max(8)
    .optional(),
  startsAt: optionalIsoDateTimeSchema,
  endsAt: optionalIsoDateTimeSchema,
  timezone: z.string().trim().max(80).optional().nullable(),
  ticketUrl: optionalHttpUrlSchema,
  minPrice: optionalNonnegativeNumberSchema,
  maxPrice: optionalNonnegativeNumberSchema,
  currency: z.preprocess(
    (value) => (typeof value === "string" && !value.trim() ? null : value),
    z.string().trim().length(3).optional().nullable(),
  ),
  priceVerified: z.boolean().default(false),
  officialSourceUrl: optionalHttpUrlSchema,
  artistIds: z.array(z.uuid()).default([]),
  categoryIds: z.array(z.uuid()).default([]),
  socialImagePath: z.string().trim().max(240).optional().nullable(),
  seoTitle: z.string().trim().max(EVENT_SEO_TITLE_MAX).optional().nullable(),
  seoDescription: z.string().trim().max(EVENT_SEO_DESCRIPTION_MAX).optional().nullable(),
});

export const adminEventPatchSchema = adminEventWriteSchema.partial();
