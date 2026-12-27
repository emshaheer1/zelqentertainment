import "server-only";
import { query } from "@/lib/db";
import type { z } from "zod";
import type { adminEventWriteSchema } from "@/lib/validation/events";
import type { adminArticleWriteSchema } from "@/lib/validation/articles";

type EventWrite = z.infer<typeof adminEventWriteSchema> & {
  organizerIds?: string[];
  listingSegment?: "past" | "featured" | "upcoming";
  isFeatured?: boolean;
};
type ArticleWrite = z.infer<typeof adminArticleWriteSchema>;

export async function createAdminEvent(input: EventWrite, actorUserId: string) {
  const inserted = await query<{ id: string }>(
    `insert into public.events (
      slug, title, description, status, is_featured, listing_segment, country_id, region_id, city_id,
      venue_id, organizer_id, starts_at, ends_at, timezone, ticket_url, min_price,
      max_price, currency, price_verified, official_source_url, social_image_path,
      seo_title, seo_description, published_at
    ) values (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,
      case when $4 in ('published','postponed','cancelled','completed') then now() else null end
    )
    returning id`,
    [
      input.slug,
      input.title,
      input.description ?? null,
      input.status,
      input.isFeatured ?? false,
      input.listingSegment ?? "upcoming",
      input.countryId ?? null,
      input.regionId ?? null,
      input.cityId ?? null,
      input.venueId ?? null,
      input.organizerId ?? null,
      input.startsAt ?? null,
      input.endsAt ?? null,
      input.timezone ?? null,
      input.ticketUrl ?? null,
      input.minPrice ?? null,
      input.maxPrice ?? null,
      input.currency ?? null,
      input.priceVerified,
      input.officialSourceUrl ?? null,
      input.socialImagePath ?? null,
      input.seoTitle ?? null,
      input.seoDescription ?? null,
    ],
  );

  const eventId = inserted.rows[0].id;
  await replaceEventLinks(eventId, input.artistIds, input.categoryIds);
  await replaceEventOrganizers(eventId, organizerIdsFromInput(input));
  await writeAudit(actorUserId, "event.create", "event", eventId);
  return eventId;
}

export async function updateAdminEvent(
  id: string,
  input: Partial<EventWrite>,
  actorUserId: string,
) {
  const current = await query<{ id: string }>(
    `select id from public.events where id = $1`,
    [id],
  );
  if (!current.rows[0]) {
    return null;
  }

  await query(
    `update public.events set
      slug = coalesce($2, slug),
      title = coalesce($3, title),
      description = coalesce($4, description),
      status = coalesce($5, status),
      is_featured = coalesce($6, is_featured),
      listing_segment = coalesce($7, listing_segment),
      country_id = case when $25 then $8::uuid else country_id end,
      region_id = case when $26 then $9::uuid else region_id end,
      city_id = case when $27 then $10::uuid else city_id end,
      venue_id = case when $28 then $11::uuid else venue_id end,
      organizer_id = case when $29 then $12::uuid else organizer_id end,
      starts_at = coalesce($13, starts_at),
      ends_at = coalesce($14, ends_at),
      timezone = coalesce($15, timezone),
      ticket_url = coalesce($16, ticket_url),
      min_price = coalesce($17, min_price),
      max_price = coalesce($18, max_price),
      currency = coalesce($19, currency),
      price_verified = coalesce($20, price_verified),
      official_source_url = coalesce($21, official_source_url),
      social_image_path = coalesce($22, social_image_path),
      seo_title = coalesce($23, seo_title),
      seo_description = coalesce($24, seo_description),
      published_at = case
        when coalesce($5, status) in ('published','postponed','cancelled','completed')
          then coalesce(published_at, now())
        else published_at
      end
     where id = $1`,
    [
      id,
      input.slug ?? null,
      input.title ?? null,
      input.description ?? null,
      input.status ?? null,
      input.isFeatured ?? null,
      input.listingSegment ?? null,
      input.countryId ?? null,
      input.regionId ?? null,
      input.cityId ?? null,
      input.venueId ?? null,
      input.organizerId ?? null,
      input.startsAt ?? null,
      input.endsAt ?? null,
      input.timezone ?? null,
      input.ticketUrl ?? null,
      input.minPrice ?? null,
      input.maxPrice ?? null,
      input.currency ?? null,
      input.priceVerified ?? null,
      input.officialSourceUrl ?? null,
      input.socialImagePath ?? null,
      input.seoTitle ?? null,
      input.seoDescription ?? null,
      input.countryId !== undefined,
      input.regionId !== undefined,
      input.cityId !== undefined,
      input.venueId !== undefined,
      input.organizerId !== undefined,
    ],
  );

  if (input.artistIds || input.categoryIds) {
    await replaceEventLinks(id, input.artistIds ?? [], input.categoryIds ?? []);
  }
  if (input.organizerIds || input.organizerId !== undefined) {
    await replaceEventOrganizers(id, organizerIdsFromInput(input));
  }
  await writeAudit(actorUserId, "event.update", "event", id);
  return id;
}

export async function archiveAdminEvent(id: string, actorUserId: string) {
  const result = await query<{ id: string }>(
    `select id from public.events where id = $1`,
    [id],
  );
  if (!result.rows[0]) {
    return null;
  }

  await query(`delete from public.events where id = $1`, [id]);
  await writeAudit(actorUserId, "event.delete", "event", id);
  return { id, archived: false };
}

export async function createAdminArticle(input: ArticleWrite, actorUserId: string) {
  const inserted = await query<{ id: string }>(
    `insert into public.articles (
      slug, title, excerpt, content, status, author_name, cover_image_path,
      seo_title, seo_description, published_at
    ) values (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,
      case when $5 = 'published' then now() else null end
    )
    returning id`,
    [
      input.slug,
      input.title,
      input.excerpt ?? null,
      input.content ?? null,
      input.status,
      input.authorName ?? null,
      input.coverImagePath ?? null,
      input.seoTitle ?? null,
      input.seoDescription ?? null,
    ],
  );
  const articleId = inserted.rows[0].id;
  for (const categoryId of input.categoryIds) {
    await query(
      `insert into public.article_category_links (article_id, category_id)
       values ($1, $2)
       on conflict do nothing`,
      [articleId, categoryId],
    );
  }
  await writeAudit(actorUserId, "article.create", "article", articleId);
  return articleId;
}

export async function createMediaRecord(input: {
  storagePath: string;
  originalName: string;
  mimeType: string;
  byteSize: number;
  altText?: string | null;
  uploadedBy: string;
}) {
  const inserted = await query<{ id: string }>(
    `insert into public.media (storage_path, original_name, mime_type, byte_size, alt_text, uploaded_by)
     values ($1, $2, $3, $4, $5, $6)
     returning id`,
    [
      input.storagePath,
      input.originalName,
      input.mimeType,
      input.byteSize,
      input.altText ?? null,
      input.uploadedBy,
    ],
  );
  await writeAudit(input.uploadedBy, "media.create", "media", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function deleteAdminMedia(id: string, actorUserId: string) {
  const existing = await query<{ id: string; storage_path: string }>(
    `select id, storage_path from public.media where id = $1`,
    [id],
  );
  const media = existing.rows[0];
  if (!media) {
    return null;
  }

  await query(
    `update public.events set social_image_path = null where social_image_path = $1`,
    [media.storage_path],
  );
  await query(
    `update public.artists set image_path = null where image_path = $1`,
    [media.storage_path],
  );
  await query(
    `update public.organizers set logo_path = null where logo_path = $1`,
    [media.storage_path],
  );
  await query(
    `update public.articles set cover_image_path = null where cover_image_path = $1`,
    [media.storage_path],
  );
  await query(
    `update public.categories set image_path = null where image_path = $1`,
    [media.storage_path],
  );
  await query(
    `update public.countries set image_path = null where image_path = $1`,
    [media.storage_path],
  );
  await query(`delete from public.media where id = $1`, [id]);
  await writeAudit(actorUserId, "media.delete", "media", id);
  return media.storage_path;
}

function organizerIdsFromInput(input: Partial<EventWrite>) {
  if (input.organizerIds) {
    return [...new Set(input.organizerIds.filter(Boolean))];
  }
  return input.organizerId ? [input.organizerId] : [];
}

async function replaceEventOrganizers(eventId: string, organizerIds: string[]) {
  await query(`delete from public.event_organizers where event_id = $1`, [eventId]);
  for (const [index, organizerId] of organizerIds.entries()) {
    await query(
      `insert into public.event_organizers (event_id, organizer_id, billing_order)
       values ($1, $2, $3)
       on conflict (event_id, organizer_id) do update
       set billing_order = excluded.billing_order`,
      [eventId, organizerId, index],
    );
  }
}

async function replaceEventLinks(
  eventId: string,
  artistIds: string[],
  categoryIds: string[],
) {
  await query(`delete from public.event_artists where event_id = $1`, [eventId]);
  await query(`delete from public.event_categories where event_id = $1`, [eventId]);
  for (const [index, artistId] of artistIds.entries()) {
    await query(
      `insert into public.event_artists (event_id, artist_id, billing_order)
       values ($1, $2, $3)`,
      [eventId, artistId, index],
    );
  }
  for (const categoryId of categoryIds) {
    await query(
      `insert into public.event_categories (event_id, category_id) values ($1, $2)`,
      [eventId, categoryId],
    );
  }
}

async function writeAudit(
  actorUserId: string,
  action: string,
  entityType: string,
  entityId: string,
) {
  await query(
    `insert into public.audit_logs (actor_user_id, action, entity_type, entity_id)
     values ($1, $2, $3, $4)`,
    [actorUserId, action, entityType, entityId],
  );
}
