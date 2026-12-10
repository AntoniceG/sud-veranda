/** Durée de conservation annoncée au visiteur (case de consentement et mentions légales). */
export const RETENTION_YEARS = 3;
/** Laisse le temps à l'envoi initial de se terminer avant de tenter un renvoi. */
const RETRY_AFTER_MS = 10 * 60 * 1000;
const RETRY_BATCH = 20;
/** Les empreintes d'IP ne servent qu'à la limite horaire : un jour suffit largement. */
const ATTEMPTS_TTL_MS = 24 * 60 * 60 * 1000;

export interface MaintenanceDeps<Lead extends { id: string }> {
  /** Demandes (hors spam) créées avant `createdBefore` dont la notification n'est pas partie. */
  findUnnotified: (createdBefore: Date, limit: number) => Promise<Lead[]>;
  /** Envoie la notification à l'équipe ; lève une erreur en cas d'échec. */
  notify: (lead: Lead) => Promise<void>;
  markNotified: (leadId: string, at: Date) => Promise<void>;
  recordEvent: (leadId: string, type: string, data: Record<string, string>) => Promise<void>;
  /** Supprime les demandes sans changement depuis `before` ; retourne leur nombre. */
  deleteLeadsInactiveSince: (before: Date) => Promise<number>;
  deleteAttemptsBefore: (before: Date) => Promise<void>;
  now?: () => Date;
}

export interface MaintenanceReport {
  purged: number;
  resent: number;
  failed: number;
  /** Étapes en erreur ; vide si tout s'est bien passé. */
  errors: string[];
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 200) : "erreur inconnue";
}

/**
 * Tâche quotidienne : purge RGPD (demandes et empreintes d'IP), puis renvoi des notifications en
 * échec. Chaque étape est indépendante : une panne de l'une n'empêche pas les autres.
 */
export async function runMaintenance<Lead extends { id: string }>(
  deps: MaintenanceDeps<Lead>,
): Promise<MaintenanceReport> {
  const now = (deps.now ?? (() => new Date()))();
  const report: MaintenanceReport = { purged: 0, resent: 0, failed: 0, errors: [] };

  // La purge passe en premier : on ne renvoie pas une demande qui doit être effacée.
  try {
    const limit = new Date(now);
    limit.setFullYear(limit.getFullYear() - RETENTION_YEARS);
    report.purged = await deps.deleteLeadsInactiveSince(limit);
  } catch (error) {
    report.errors.push(`purge : ${describeError(error)}`);
  }

  try {
    await deps.deleteAttemptsBefore(new Date(now.getTime() - ATTEMPTS_TTL_MS));
  } catch (error) {
    report.errors.push(`empreintes : ${describeError(error)}`);
  }

  try {
    const leads = await deps.findUnnotified(new Date(now.getTime() - RETRY_AFTER_MS), RETRY_BATCH);
    for (const lead of leads) {
      try {
        await deps.notify(lead);
        await deps.markNotified(lead.id, now);
        await deps.recordEvent(lead.id, "email_sent", { kind: "notification", retry: "true" });
        report.resent += 1;
      } catch (error) {
        report.failed += 1;
        await deps.recordEvent(lead.id, "email_failed", {
          kind: "notification",
          retry: "true",
          message: describeError(error),
        });
      }
    }
  } catch (error) {
    report.errors.push(`renvoi : ${describeError(error)}`);
  }

  return report;
}
