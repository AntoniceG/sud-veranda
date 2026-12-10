import { timingSafeEqual } from "node:crypto";
import { isLeadBackendConfigured } from "@/config/server-env";
import { runMaintenance } from "@/lib/leads/maintenance";
import { createMaintenanceDeps } from "@/lib/leads/maintenance-live";

function isAuthorized(header: string | null, secret: string): boolean {
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header ?? "");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

/**
 * Tâche quotidienne appelée par Vercel Cron (vercel.json), qui envoie `CRON_SECRET` dans
 * l'en-tête Authorization. Sans ce secret, la route reste fermée.
 */
export async function GET(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "non configuré" }, { status: 503 });
  if (!isAuthorized(request.headers.get("authorization"), secret)) {
    return Response.json({ error: "refusé" }, { status: 401 });
  }
  if (!isLeadBackendConfigured()) return Response.json({ skipped: true });

  const report = await runMaintenance(createMaintenanceDeps());
  if (report.errors.length > 0 || report.failed > 0) {
    console.error(`[maintenance] ${JSON.stringify(report)}`);
  } else {
    console.info(`[maintenance] ${JSON.stringify(report)}`);
  }
  // Un code d'erreur fait apparaître l'exécution en échec dans Vercel.
  return Response.json(report, { status: report.errors.length > 0 ? 500 : 200 });
}
