import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminEvent } from "@/lib/queries/admin";
import { listAdminEvents } from "@/lib/queries/cms";
import { ResolveError, resolveEventRelations } from "@/lib/queries/resolve-names";
import { normalizeStoredEventTime } from "@/lib/datetime";
import { validationErrorMessage } from "@/lib/validation/common";
import { withListingFields } from "@/lib/events/listing-segment";
import { adminEventWriteSchema } from "@/lib/validation/events";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }
  return jsonOk({ events: await listAdminEvents() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }

  const body = await request.json().catch(() => null);
  const parsed = adminEventWriteSchema.safeParse(body);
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
    const id = await createAdminEvent(
      withListingFields({
        ...parsed.data,
        ...relations,
        startsAt: normalizeStoredEventTime(
          parsed.data.startsAt,
          parsed.data.timezone,
        ),
        endsAt: normalizeStoredEventTime(
          parsed.data.endsAt,
          parsed.data.timezone,
        ),
      }),
      admin.user_id,
    );
    return jsonOk({ id }, 201);
  } catch (error) {
    if (error instanceof ResolveError) {
      return jsonError(error.message, error.status);
    }
    return jsonError("Could not create event", 409);
  }
}
