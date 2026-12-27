import { z } from "zod";
import { strongAdminPasswordSchema } from "@/lib/validation/auth";
import { slugSchema, typedTokenSchema } from "@/lib/validation/common";

export const PUBLISH_STATUSES = ["draft", "published", "archived"] as const;
export const publishStatusSchema = typedTokenSchema(PUBLISH_STATUSES);

export const PROFILE_KINDS = ["artist", "celebrity"] as const;
export const profileKindSchema = typedTokenSchema(PROFILE_KINDS);

export const REGION_TYPES = [
  "state",
  "province",
  "territory",
  "region",
  "emirate",
  "prefecture",
] as const;

export const ADMIN_ROLES = ["admin", "editor"] as const;

export const artistWriteSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: slugSchema,
  profileKind: profileKindSchema.default("artist"),
  profession: z.string().trim().max(120).optional().nullable(),
  genre: z.string().trim().max(120).optional().nullable(),
  country: z.string().trim().max(120).optional().nullable(),
  bio: z.string().trim().max(4000).optional().nullable(),
  careerHighlights: z.string().trim().max(4000).optional().nullable(),
  imagePath: z.string().trim().max(240).optional().nullable(),
  status: publishStatusSchema.default("draft"),
  isPopular: z.boolean().default(false),
});

export const organizerWriteSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: slugSchema,
  description: z.string().trim().max(4000).optional().nullable(),
  website: z.url().optional().nullable(),
  logoPath: z.string().trim().max(240).optional().nullable(),
  status: publishStatusSchema.default("draft"),
});

export const countryWriteSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
  isoCode: z
    .string()
    .trim()
    .length(2)
    .transform((value) => value.toUpperCase()),
  imagePath: z.string().trim().max(240).optional().nullable(),
});

export const regionWriteSchema = z.object({
  id: z.uuid().optional(),
  countryId: z.uuid().optional(),
  country: z.string().trim().min(1).max(120).optional(),
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
  regionType: typedTokenSchema(REGION_TYPES),
});

export const cityWriteSchema = z.object({
  id: z.uuid().optional(),
  countryId: z.uuid().optional(),
  country: z.string().trim().min(1).max(120).optional(),
  regionId: z.uuid().optional().nullable(),
  region: z.string().trim().max(120).optional().nullable(),
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
});

export const venueWriteSchema = z.object({
  id: z.uuid().optional(),
  cityId: z.uuid().optional(),
  city: z.string().trim().min(1).max(120).optional(),
  country: z.string().trim().max(120).optional().nullable(),
  name: z.string().trim().min(1).max(160),
  slug: slugSchema,
  address: z.string().trim().max(240).optional().nullable(),
});

export const categoryWriteSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(80),
  slug: slugSchema,
  imagePath: z.string().trim().max(240).optional().nullable(),
});

export const homepageImageWriteSchema = z.object({
  type: z.enum(["category", "country", "article"]),
  id: z.uuid(),
  imagePath: z.string().trim().max(240).optional().nullable(),
});

export const homepageHeroWriteSchema = z.object({
  type: z.literal("hero"),
  slides: z.array(z.string().trim().min(1).max(240)).min(1).max(8),
});

export const mediaUpdateSchema = z.object({
  originalName: z.string().trim().min(1).max(180).optional(),
  altText: z.string().trim().max(240).optional().nullable(),
});

export const adminUserUpdateSchema = z.object({
  id: z.uuid(),
  email: z.email().optional(),
  password: strongAdminPasswordSchema.optional(),
  role: typedTokenSchema(ADMIN_ROLES).optional(),
  isActive: z.boolean().optional(),
});

export const contactUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email(),
  message: z.string().trim().min(8).max(4000),
});

export const settingsWriteSchema = z.object({
  key: z.enum(["homepage", "contact", "company", "legal", "footer"]),
  value: z.record(z.string(), z.unknown()),
});

export const adminUserWriteSchema = z.object({
  email: z.email(),
  password: strongAdminPasswordSchema,
  role: typedTokenSchema(ADMIN_ROLES).default("editor"),
});

export const newsletterSchema = z.object({
  email: z.email(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email(),
  message: z.string().trim().min(8).max(4000),
});
