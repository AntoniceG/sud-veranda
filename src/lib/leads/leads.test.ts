import { describe, expect, it, vi } from "vitest";
import { signWebhookBody } from "@/lib/n8n/sign";
import { verifyTurnstile } from "@/lib/turnstile";
import { formatFrenchPhone, normalizeFrenchPhone } from "./phone";
import { createLeadSchemas } from "./schema";
import { submitLead, type SubmitDeps } from "./submit";

const schemas = createLeadSchemas(["verandas", "extensions", "autre"]);

const valid = {
  projectType: "verandas",
  postalCode: "13100",
  propertyType: "maison",
  occupancy: "proprietaire",
  timeline: "1-3-mois",
  description: "",
  fullName: "Claire Martin",
  phone: "06 12 34 56 78",
  email: "Claire@Example.com",
  callSlot: "",
  consent: true,
  website: "",
  turnstileToken: "token",
};

function makeDeps(overrides: Partial<SubmitDeps> = {}): SubmitDeps {
  return {
    verifyCaptcha: vi.fn(async () => true),
    hasRecentDuplicate: vi.fn(async () => false),
    allowSubmission: vi.fn(async () => true),
    insertLead: vi.fn(async () => ({ id: "1", refNumber: 42, createdAt: "2026-11-22T10:00:00Z" })),
    afterResponse: vi.fn((task) => void task()),
    deliver: vi.fn(async () => {}),
    now: () => new Date("2026-11-22T10:00:00Z"),
    ...overrides,
  };
}

describe("téléphone français", () => {
  it("normalise les saisies courantes en E.164", () => {
    expect(normalizeFrenchPhone("06 12 34 56 78")).toBe("+33612345678");
    expect(normalizeFrenchPhone("06.12.34.56.78")).toBe("+33612345678");
    expect(normalizeFrenchPhone("+33 6 12 34 56 78")).toBe("+33612345678");
    expect(normalizeFrenchPhone("0033612345678")).toBe("+33612345678");
  });

  it("refuse un numéro invalide", () => {
    expect(normalizeFrenchPhone("12345")).toBeNull();
    expect(normalizeFrenchPhone("00 12 34 56 78")).toBeNull();
  });

  it("formate pour l'affichage", () => {
    expect(formatFrenchPhone("+33612345678")).toBe("06 12 34 56 78");
  });
});

describe("schémas du devis", () => {
  it("valide une soumission complète et normalise e-mail et téléphone", () => {
    const parsed = schemas.submission.parse(valid);
    expect(parsed.email).toBe("claire@example.com");
    expect(parsed.phone).toBe("+33612345678");
    expect(parsed.callSlot).toBeUndefined();
  });

  it("refuse un type de projet inconnu et un code postal invalide", () => {
    expect(schemas.project.safeParse({ projectType: "piscine", postalCode: "13100" }).success).toBe(
      false,
    );
    expect(schemas.project.safeParse({ projectType: "verandas", postalCode: "1310" }).success).toBe(
      false,
    );
  });

  it("exige le consentement", () => {
    expect(schemas.contact.safeParse({ ...valid, consent: false }).success).toBe(false);
  });
});

describe("submitLead", () => {
  it("enregistre le lead puis livre e-mails et webhook après la réponse", async () => {
    const deps = makeDeps();
    const result = await submitLead(valid, { schemas }, deps);
    expect(result).toEqual({ ok: true });
    expect(deps.insertLead).toHaveBeenCalledOnce();
    expect(deps.deliver).toHaveBeenCalledOnce();
  });

  it("renvoie les erreurs par champ sans rien enregistrer", async () => {
    const deps = makeDeps();
    const result = await submitLead({ ...valid, email: "pas-un-mail" }, { schemas }, deps);
    expect(result).toMatchObject({ ok: false, error: "invalid" });
    expect(deps.insertLead).not.toHaveBeenCalled();
  });

  it("répond par un succès au robot qui remplit le champ piège, sans rien enregistrer", async () => {
    const deps = makeDeps();
    const result = await submitLead({ ...valid, website: "http://spam" }, { schemas }, deps);
    expect(result).toEqual({ ok: true });
    expect(deps.insertLead).not.toHaveBeenCalled();
  });

  it("refuse quand l'anti-robot échoue", async () => {
    const deps = makeDeps({ verifyCaptcha: vi.fn(async () => false) });
    expect(await submitLead(valid, { schemas }, deps)).toEqual({ ok: false, error: "captcha" });
    expect(deps.insertLead).not.toHaveBeenCalled();
  });

  it("ignore un doublon récent", async () => {
    const deps = makeDeps({ hasRecentDuplicate: vi.fn(async () => true) });
    expect(await submitLead(valid, { schemas }, deps)).toEqual({ ok: true });
    expect(deps.insertLead).not.toHaveBeenCalled();
  });

  it("refuse au-delà de la limite d'envois, sans rien enregistrer", async () => {
    const deps = makeDeps({ allowSubmission: vi.fn(async () => false) });
    expect(await submitLead(valid, { ip: "203.0.113.7", schemas }, deps)).toEqual({
      ok: false,
      error: "limit",
    });
    expect(deps.allowSubmission).toHaveBeenCalledWith("203.0.113.7");
    expect(deps.insertLead).not.toHaveBeenCalled();
  });
});

describe("Turnstile", () => {
  it("refuse un jeton vide sans appeler le réseau", async () => {
    const fetchImpl = vi.fn();
    expect(
      await verifyTurnstile("", "secret", undefined, fetchImpl as unknown as typeof fetch),
    ).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("accepte uniquement une réponse success:true et refuse en cas d'erreur réseau", async () => {
    const ok = vi.fn(async () => Response.json({ success: true }));
    const ko = vi.fn(async () => Response.json({ success: false }));
    const boom = vi.fn(async () => {
      throw new Error("réseau");
    });
    expect(await verifyTurnstile("t", "s", undefined, ok as unknown as typeof fetch)).toBe(true);
    expect(await verifyTurnstile("t", "s", undefined, ko as unknown as typeof fetch)).toBe(false);
    expect(await verifyTurnstile("t", "s", undefined, boom as unknown as typeof fetch)).toBe(false);
  });
});

describe("signature du webhook n8n", () => {
  it("est stable et dépend du secret, de l'horodatage et du corps", () => {
    const base = signWebhookBody("secret", "1700000000", '{"a":1}');
    expect(base).toMatch(/^sha256=[0-9a-f]{64}$/);
    expect(signWebhookBody("secret", "1700000000", '{"a":1}')).toBe(base);
    expect(signWebhookBody("autre", "1700000000", '{"a":1}')).not.toBe(base);
    expect(signWebhookBody("secret", "1700000001", '{"a":1}')).not.toBe(base);
    expect(signWebhookBody("secret", "1700000000", '{"a":2}')).not.toBe(base);
  });
});
