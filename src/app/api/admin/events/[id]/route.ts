import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { archiveAdminEvent, updateAdminEvent } from "@/lib/queries/admin";
import { getAdminEvent } from "@/lib/queries/cms";
import { ResolveError, resolveEventRelations } from "@/lib/queries/resolve-names";
import { normalizeStoredEventTime } from "@/lib/datetime";
import { validationErrorMessage } from "@/lib/validation/common";
import { withListingFields } from "@/lib/events/listing-segment";
import { adminEventPatchSchema } from "@/lib/validation/events";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }
  const { id } = await context.params;
  const event = await getAdminEvent(id);
  if (!event) {
    return jsonError("Event not found", 404);
  }
  return jsonOk({ event });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = adminEventPatchSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      validationErrorMessage(
        parsed.error,
        "Could not save this event.",
      ),
      400,
    );
  }

  try {
    const relations = await resolveEventRelations(parsed.data, admin.user_id);
    const current = await getAdminEvent(id);
    const timeZone =
      parsed.data.timezone ??
      (typeof current?.timezone === "string" ? current.timezone : null);
    const updated = await updateAdminEvent(
      id,
      withListingFields({
        ...parsed.data,
        ...relations,
        startsAt: normalizeStoredEventTime(parsed.data.startsAt, timeZone),
        endsAt: normalizeStoredEventTime(parsed.data.endsAt, timeZone),
      }),
      admin.user_id,
    );
    if (!updated) {
      return jsonError("Event not found", 404);
    }
    return jsonOk({ id: updated });
  } catch (error) {
    if (error instanceof ResolveError) {
      return jsonError(error.message, error.status);
    }
    return jsonError("Could not update event", 409);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;
  const result = await archiveAdminEvent(id, admin.user_id);
  if (!result) {
    return jsonError("Event not found", 404);
  }
  return jsonOk(result);
}
