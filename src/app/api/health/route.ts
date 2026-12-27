import { query } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api/http";

export async function GET() {
  try {
    await query("select 1");
    return jsonOk({ ok: true, database: "local" });
  } catch {
    return jsonError("Database unavailable", 503);
  }
}
