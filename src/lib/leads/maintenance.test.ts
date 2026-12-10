import { describe, expect, it, vi } from "vitest";
import { runMaintenance, type MaintenanceDeps } from "./maintenance";

type Lead = { id: string };

function makeDeps(overrides: Partial<MaintenanceDeps<Lead>> = {}): MaintenanceDeps<Lead> {
  return {
    findUnnotified: vi.fn(async () => [{ id: "a" }, { id: "b" }]),
    notify: vi.fn(async () => {}),
    markNotified: vi.fn(async () => {}),
    recordEvent: vi.fn(async () => {}),
    deleteLeadsInactiveSince: vi.fn(async () => 0),
    deleteAttemptsBefore: vi.fn(async () => {}),
    now: () => new Date("2026-12-10T06:00:00.000Z"),
    ...overrides,
  };
}

describe("tâche quotidienne", () => {
  it("renvoie les notifications en attente et les marque envoyées", async () => {
    const deps = makeDeps();
    expect(await runMaintenance(deps)).toEqual({ purged: 0, resent: 2, failed: 0, errors: [] });
    expect(deps.findUnnotified).toHaveBeenCalledWith(new Date("2026-12-10T05:50:00.000Z"), 20);
    expect(deps.markNotified).toHaveBeenCalledTimes(2);
  });

  it("ne marque pas une demande dont le renvoi échoue, et continue avec les suivantes", async () => {
    const deps = makeDeps({
      notify: vi.fn(async (lead: Lead) => {
        if (lead.id === "a") throw new Error("Resend indisponible");
      }),
    });
    expect(await runMaintenance(deps)).toMatchObject({ resent: 1, failed: 1 });
    expect(deps.markNotified).toHaveBeenCalledExactlyOnceWith("b", expect.any(Date));
    expect(deps.recordEvent).toHaveBeenCalledWith("a", "email_failed", {
      kind: "notification",
      retry: "true",
      message: "Resend indisponible",
    });
  });

  it("purge les demandes de plus de 3 ans et les empreintes de plus d'un jour", async () => {
    const deps = makeDeps({ deleteLeadsInactiveSince: vi.fn(async () => 4) });
    expect(await runMaintenance(deps)).toMatchObject({ purged: 4 });
    expect(deps.deleteLeadsInactiveSince).toHaveBeenCalledWith(
      new Date("2023-12-10T06:00:00.000Z"),
    );
    expect(deps.deleteAttemptsBefore).toHaveBeenCalledWith(new Date("2026-12-09T06:00:00.000Z"));
  });

  it("fait les renvois même si la purge est en panne", async () => {
    const deps = makeDeps({
      deleteLeadsInactiveSince: vi.fn(async () => {
        throw new Error("base occupée");
      }),
    });
    expect(await runMaintenance(deps)).toMatchObject({
      resent: 2,
      errors: ["purge : base occupée"],
    });
  });
});
