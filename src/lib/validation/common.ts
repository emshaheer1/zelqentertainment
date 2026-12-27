import { z } from "zod";

export function normalizeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeHttpUrl(value: unknown) {
  if (value == null) return value;
  if (typeof value !== "string") return value;
  const trimmed = value
    .trim()
    .replace(/^['"]+|['"]+$/g, "")
    .replace(/[\\'"]+$/g, "")
    .trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/\//, "")}`;
}

export function normalizeDateTime(value: unknown) {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return value;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/.test(value)) {
    return value;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toISOString();
}

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const adminSlugSchema = z.preprocess(
  (value) => (typeof value === "string" ? normalizeSlug(value) : value),
  slugSchema,
);

export const optionalHttpUrlSchema = z.preprocess(
  normalizeHttpUrl,
  z
    .url()
    .refine((value) => value.startsWith("http://") || value.startsWith("https://"), {
      message: "Enter a valid http or https URL.",
    })
    .optional()
    .nullable(),
);

export const optionalIsoDateTimeSchema = z.preprocess(
  normalizeDateTime,
  z
    .union([
      z.iso.datetime(),
      z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/),
    ])
    .optional()
    .nullable(),
);

export const optionalNonnegativeNumberSchema = z.preprocess((value) => {
  if (value == null || value === "") return null;
  if (typeof value === "string") {
    const cleaned = value.replace(/[^0-9.]/g, "");
    return cleaned ? Number(cleaned) : null;
  }
  return value;
}, z.number().nonnegative().optional().nullable());

const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  slug: "Slug",
  description: "Description",
  status: "Status",
  startsAt: "Start date",
  ticketUrl: "Ticket URL",
  officialSourceUrl: "Official source URL",
  minPrice: "Minimum price",
  currency: "Currency",
  seoTitle: "SEO title",
  seoDescription: "SEO description",
  organizers: "Organizers",
  organizer: "Organizer",
};

export function validationErrorMessage(
  error: z.ZodError,
  fallback: string,
) {
  const issue = error.issues[0];
  if (!issue) return fallback;
  const key = String(issue.path[0] ?? "");
  const label = FIELD_LABELS[key] || key;
  if (!label) return fallback;

  if (issue.code === "too_big" && "maximum" in issue && issue.origin === "string") {
    return `${label} must be ${issue.maximum} characters or fewer.`;
  }
  if (issue.code === "too_small" && "minimum" in issue && Number(issue.minimum) <= 1) {
    return `${label} is required.`;
  }
  return `${label}: ${issue.message}`;
}

export function typedTokenSchema<const T extends readonly [string, ...string[]]>(
  values: T,
) {
  return z
    .string()
    .trim()
    .transform((value) => value.toLowerCase().replace(/[\s-]+/g, "_"))
    .pipe(z.enum(values));
}

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export function searchParamsToObject(url: URL) {
  return Object.fromEntries(url.searchParams.entries());
}
