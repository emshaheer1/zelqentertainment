import type { z } from "zod";
import {
  EVENT_LISTING_SEGMENTS,
  type adminEventWriteSchema,
} from "@/lib/validation/events";

type WriteInput = {
  listingSegment?: z.infer<typeof adminEventWriteSchema>["listingSegment"];
  isFeatured?: boolean;
};

export function resolveEventListingSegment(input: WriteInput) {
  if (
    input.listingSegment &&
    EVENT_LISTING_SEGMENTS.includes(input.listingSegment)
  ) {
    return input.listingSegment;
  }
  if (input.isFeatured) {
    return "featured" as const;
  }
  return "upcoming" as const;
}

export function withListingFields<T extends WriteInput>(input: T) {
  if (input.listingSegment === undefined && input.isFeatured === undefined) {
    return input;
  }
  const listingSegment = resolveEventListingSegment(input);
  return {
    ...input,
    listingSegment,
    isFeatured: listingSegment === "featured",
  };
}