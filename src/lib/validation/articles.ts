import { z } from "zod";
import { slugSchema, typedTokenSchema } from "@/lib/validation/common";
import { PUBLISH_STATUSES } from "@/lib/validation/cms";

export const adminArticleWriteSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(180),
  excerpt: z.string().trim().max(500).optional().nullable(),
  content: z.string().trim().max(20000).optional().nullable(),
  status: typedTokenSchema(PUBLISH_STATUSES).default("draft"),
  authorName: z.string().trim().max(120).optional().nullable(),
  coverImagePath: z.string().trim().max(240).optional().nullable(),
  seoTitle: z.string().trim().max(180).optional().nullable(),
  seoDescription: z.string().trim().max(2000).optional().nullable(),
  categoryIds: z.array(z.uuid()).default([]),
});
