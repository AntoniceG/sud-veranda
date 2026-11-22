"use client";

import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { submitQuote } from "@/app/devis/actions";
import { ChoiceGroup, TextareaField, TextField, FieldShell } from "@/components/quote/fields";
import { TurnstileWidget } from "@/components/quote/turnstile-widget";
import { Button } from "@/components/ui/button";
import { readAttribution } from "@/lib/attribution";
import {
  CALL_SLOTS,
  CALL_SLOT_LABELS,
  OCCUPANCIES,
  OCCUPANCY_LABELS,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
  TIMELINES,
  TIMELINE_LABELS,
  createLeadSchemas,
  toFieldErrors,
  type CallSlot,
} from "@/lib/leads/schema";
import {
  clearQuoteDraft,
  parseQuoteDraft,
  readQuoteDraftRaw,
  type QuoteDraft,
} from "@/lib/quote-draft";

interface QuoteFormProps {
  projectTypes: ReadonlyArray<{ value: string; label: string }>;
  turnstileSiteKey: string | null;
  successHref: string;
  callbackDelay: string | null;
  phoneDisplay: string | null;
  consentNotice: { controller: string; contactEmail: string | null; retention: string };
}

interface FormValues {
  projectType: string;
  postalCode: string;
  propertyType: string;
  occupancy: string;
  timeline: string;
  description: string;
  fullName: string;
  phone: string;
  email: string;
  callSlot: string;
  consent: boolean;
  /** Champ piège : un humain ne le voit pas, un robot le remplit. */
  website: string;
}

const INITIAL: FormValues = {
  projectType: "",
  postalCode: "",
  propertyType: "",
  occupancy: "",
  timeline: "",
  description: "",
  fullName: "",
  phone: "",
  email: "",
  callSlot: "",
  consent: false,
  website: "",
};

const STEPS = [
  { key: "project", title: "Votre projet" },
  { key: "details", title: "Votre maison" },
  { key: "description", title: "Vos envies" },
  { key: "contact", title: "Vos coordonnées" },
] as const;

const ERROR_MESSAGES = {
  captcha: "La vérification anti-robot a échoué. Rechargez la page puis réessayez.",
  server: "Un problème est survenu de notre côté. Réessayez dans un instant ou appelez-nous.",
} as const;

const subscribeNothing = () => () => {};

/**
 * Formulaire de devis en quatre étapes. Chaque étape est validée dans le navigateur avec les
 * mêmes schémas Zod que le serveur (lib/leads/schema.ts) ; la soumission finale passe par une
 * action serveur (anti-robot, anti-doublon, enregistrement, e-mails).
 *
 * Le brouillon du mini-formulaire du hero (type de projet + code postal) est lu dans la session du
 * navigateur : côté serveur il n'existe pas, donc le formulaire interne est remonté une fois après
 * l'hydratation avec les valeurs reprises (pas de décalage d'hydratation).
 */
export function QuoteForm(props: QuoteFormProps) {
  const rawDraft = useSyncExternalStore(subscribeNothing, readQuoteDraftRaw, () => null);
  return <QuoteFormInner key={rawDraft ?? "none"} {...props} draft={parseQuoteDraft(rawDraft)} />;
}

function QuoteFormInner({
  projectTypes,
  turnstileSiteKey,
  successHref,
  callbackDelay,
  phoneDisplay,
  consentNotice,
  draft,
}: QuoteFormProps & { draft: QuoteDraft | null }) {
  const router = useRouter();
  const schemas = useMemo(
    () => createLeadSchemas(projectTypes.map((p) => p.value)),
    [projectTypes],
  );
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<FormValues>(() => ({ ...INITIAL, ...draft }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [token, setToken] = useState("");
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  function validateStep(index: number): boolean {
    const schema = [schemas.project, schemas.details, schemas.description, schemas.contact][index];
    if (!schema) return true;
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return true;
    }
    setErrors(toFieldErrors(result.error));
    return false;
  }

  function goTo(next: number) {
    setStep(next);
    setFormError(null);
    // Replace le focus sur le titre de l'étape : repère pour les lecteurs d'écran.
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (step < STEPS.length - 1) {
      if (validateStep(step)) goTo(step + 1);
      return;
    }
    if (!validateStep(step)) return;

    setPending(true);
    setFormError(null);
    const attribution = readAttribution();
    try {
      const result = await submitQuote({
        ...values,
        turnstileToken: token,
        utm: attribution?.utm ?? {},
        landingPath: attribution?.landingPath,
        referrer: attribution?.referrer ?? undefined,
      });
      if (result.ok) {
        clearQuoteDraft();
        router.push(successHref);
        return;
      }
      if (result.error === "invalid") {
        setErrors(result.fieldErrors);
        const firstInvalid = Object.keys(result.fieldErrors)[0];
        const stepOfField = firstInvalid ? fieldStep(firstInvalid) : step;
        if (stepOfField !== step) goTo(stepOfField);
      } else {
        setFormError(ERROR_MESSAGES[result.error]);
      }
    } catch {
      setFormError(ERROR_MESSAGES.server);
    } finally {
      setPending(false);
    }
  }

  const isLast = step === STEPS.length - 1;
  const captchaReady = !turnstileSiteKey || token !== "";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="sv-relief rounded-[0.5rem] bg-ivory p-6 md:p-10"
    >
      <div
        aria-hidden
        className="flex items-center justify-between text-xs font-semibold tracking-[0.2em] text-olive-soft uppercase"
      >
        <span>
          Étape {step + 1} sur {STEPS.length}
        </span>
        <span>{STEPS[step]?.title}</span>
      </div>
      <div className="sv-progress mt-3" aria-hidden>
        <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
      </div>

      <h2
        ref={heading}
        tabIndex={-1}
        className="mt-8 font-display text-3xl leading-tight text-terracotta outline-none md:text-4xl"
      >
        {STEP_HEADINGS[step]}
      </h2>

      <div className="mt-8 space-y-7">
        {step === 0 ? (
          <>
            <ChoiceGroup
              label="Quel est votre projet ?"
              name="projectType"
              value={values.projectType}
              options={projectTypes}
              onChange={(value) => set("projectType", value)}
              error={errors.projectType}
            />
            <TextField
              label="Code postal du chantier"
              name="postalCode"
              value={values.postalCode}
              onChange={(value) => set("postalCode", value)}
              error={errors.postalCode}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              placeholder="13100"
            />
          </>
        ) : null}

        {step === 1 ? (
          <>
            <ChoiceGroup
              label="Type de bien"
              name="propertyType"
              value={values.propertyType}
              options={PROPERTY_TYPES.map((value) => ({
                value,
                label: PROPERTY_TYPE_LABELS[value],
              }))}
              onChange={(value) => set("propertyType", value)}
              error={errors.propertyType}
            />
            <ChoiceGroup
              label="Vous êtes"
              name="occupancy"
              value={values.occupancy}
              options={OCCUPANCIES.map((value) => ({ value, label: OCCUPANCY_LABELS[value] }))}
              onChange={(value) => set("occupancy", value)}
              error={errors.occupancy}
            />
            <ChoiceGroup
              label="Quand souhaitez-vous démarrer ?"
              name="timeline"
              value={values.timeline}
              options={TIMELINES.map((value) => ({ value, label: TIMELINE_LABELS[value] }))}
              onChange={(value) => set("timeline", value)}
              error={errors.timeline}
            />
          </>
        ) : null}

        {step === 2 ? (
          <TextareaField
            label="Décrivez votre projet"
            name="description"
            value={values.description}
            onChange={(value) => set("description", value)}
            error={errors.description}
            optional
            hint="Surface envisagée, orientation, matériau préféré, contraintes… Quelques lignes suffisent."
            placeholder="Ex. : véranda de 20 m² côté sud, accolée au salon, en aluminium."
          />
        ) : null}

        {step === 3 ? (
          <>
            <div className="grid gap-7 sm:grid-cols-2">
              <TextField
                label="Nom et prénom"
                name="fullName"
                value={values.fullName}
                onChange={(value) => set("fullName", value)}
                error={errors.fullName}
                autoComplete="name"
              />
              <TextField
                label="Téléphone"
                name="phone"
                type="tel"
                value={values.phone}
                onChange={(value) => set("phone", value)}
                error={errors.phone}
                autoComplete="tel"
                inputMode="tel"
                placeholder="06 12 34 56 78"
              />
            </div>
            <TextField
              label="Adresse e-mail"
              name="email"
              type="email"
              value={values.email}
              onChange={(value) => set("email", value)}
              error={errors.email}
              autoComplete="email"
              inputMode="email"
            />
            <ChoiceGroup<CallSlot>
              label="Quand préférez-vous être rappelé ?"
              name="callSlot"
              value={(values.callSlot as CallSlot | "") ?? ""}
              options={CALL_SLOTS.map((value) => ({ value, label: CALL_SLOT_LABELS[value] }))}
              onChange={(value) => set("callSlot", value)}
              error={errors.callSlot}
              optional
            />

            {/* Champ piège : hors écran, ignoré des lecteurs d'écran et du clavier. */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Ne pas remplir
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  name="website"
                  value={values.website}
                  onChange={(event) => set("website", event.target.value)}
                />
              </label>
            </div>

            <FieldShell label="" error={errors.consent} htmlFor="consent">
              <label className="flex cursor-pointer gap-3 text-sm leading-relaxed text-olive">
                <input
                  id="consent"
                  type="checkbox"
                  checked={values.consent}
                  onChange={(event) => set("consent", event.target.checked)}
                  aria-invalid={errors.consent ? true : undefined}
                  className="mt-1 size-5 shrink-0 accent-[var(--terracotta)]"
                />
                <span>
                  J&apos;accepte que {consentNotice.controller} utilise ces informations pour me
                  rappeler et établir un devis. Elles sont conservées {consentNotice.retention} et
                  ne sont jamais revendues.
                  {consentNotice.contactEmail
                    ? ` Pour les consulter ou les supprimer : ${consentNotice.contactEmail}.`
                    : ""}
                </span>
              </label>
            </FieldShell>

            {turnstileSiteKey ? (
              <TurnstileWidget siteKey={turnstileSiteKey} onToken={setToken} />
            ) : null}
          </>
        ) : null}
      </div>

      {formError ? (
        <p
          role="alert"
          className="mt-6 rounded border border-[#b3261e]/30 bg-[#b3261e]/5 p-4 text-sm text-[#8c1d18]"
        >
          {formError}
          {phoneDisplay ? ` Vous pouvez aussi nous appeler au ${phoneDisplay}.` : ""}
        </p>
      ) : null}

      <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {step > 0 ? (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => goTo(step - 1)}
            disabled={pending}
          >
            <ArrowLeft aria-hidden /> Retour
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" size="lg" disabled={pending || (isLast && !captchaReady)}>
          {pending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden /> Envoi en cours…
            </>
          ) : isLast ? (
            <>
              <Check aria-hidden /> Envoyer ma demande
            </>
          ) : (
            <>
              Continuer <ArrowRight aria-hidden />
            </>
          )}
        </Button>
      </div>

      {isLast ? (
        <p className="mt-5 text-sm text-olive-soft">
          {callbackDelay ? `Nous vous rappelons ${callbackDelay}. ` : ""}Sans engagement, devis
          gratuit.
        </p>
      ) : null}
    </form>
  );
}

const STEP_HEADINGS = [
  "Dites-nous ce que vous imaginez",
  "Parlons de votre maison",
  "Racontez-nous votre projet",
  "Où et quand vous rappeler ?",
] as const;

/** Étape qui contient un champ donné (pour revenir sur la bonne étape après une erreur serveur). */
function fieldStep(field: string): number {
  if (["projectType", "postalCode"].includes(field)) return 0;
  if (["propertyType", "occupancy", "timeline"].includes(field)) return 1;
  if (field === "description") return 2;
  return 3;
}
