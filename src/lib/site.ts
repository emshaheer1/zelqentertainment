import { BRAND_NAME } from "@/lib/brand";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const SITE_DESCRIPTION =
  `${BRAND_NAME} is an independent global platform for discovering concerts, festivals, and live entertainment.`;

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
