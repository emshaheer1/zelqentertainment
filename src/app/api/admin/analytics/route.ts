import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  getAnalyticsSummary,
  getDashboardStats,
  listAuditLogs,
  listContactMessages,
} from "@/lib/queries/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk({
    stats: await getDashboardStats(),
    analytics: await getAnalyticsSummary(),
    audit: await listAuditLogs(),
    messages: await listContactMessages(),
  });
}
