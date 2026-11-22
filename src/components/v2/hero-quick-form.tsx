"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { createLeadSchemas } from "@/lib/leads/schema";
import { saveQuoteDraft } from "@/lib/quote-draft";

interface HeroQuickFormProps {
  projectTypes: ReadonlyArray<{ value: string; label: string }>;
  callbackDelay: string | null;
}

/**
 * Mini-formulaire du hero : type de projet + code postal. Les deux réponses sont mémorisées dans
 * la session du navigateur (jamais dans l'URL) et préremplissent la première étape du devis.
 */
export function HeroQuickForm({ projectTypes, callbackDelay }: HeroQuickFormProps) {
  const router = useRouter();
  const id = useId();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const draft = {
      projectType: String(form.get("projectType") ?? ""),
      postalCode: String(form.get("postalCode") ?? "").trim(),
    };
    const { project } = createLeadSchemas(projectTypes.map((option) => option.value));
    const result = project.safeParse(draft);
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      return;
    }
    saveQuoteDraft(result.data);
    router.push("/devis");
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="sv-quick sv-fade-in rounded-[0.5rem] p-5 lg:px-7 lg:py-5"
      style={{ "--delay": "1.35s" } as React.CSSProperties}
      aria-labelledby={`${id}-title`}
    >
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.35fr_0.8fr_auto] lg:gap-5">
        <div className="lg:pt-1">
          <h2
            id={`${id}-title`}
            className="font-display text-xl leading-tight text-ivory lg:text-[1.45rem]"
          >
            Parlons de votre projet
          </h2>
          <p className="mt-1 text-[0.8rem] leading-snug text-ivory/65">
            {callbackDelay ? `Nous vous rappelons ${callbackDelay}. ` : ""}Sans engagement.
          </p>
        </div>
        <div>
          <label htmlFor={`${id}-type`} className="mb-1.5 block text-sm font-medium text-ivory/85">
            Que souhaitez-vous créer ?
          </label>
          <select
            id={`${id}-type`}
            name="projectType"
            defaultValue=""
            aria-invalid={errors.projectType ? true : undefined}
            aria-describedby={errors.projectType ? `${id}-type-err` : undefined}
          >
            <option value="" disabled>
              Choisir…
            </option>
            {projectTypes.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.projectType ? (
            <p id={`${id}-type-err`} className="mt-1.5 text-sm text-sun">
              {errors.projectType}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${id}-cp`} className="mb-1.5 block text-sm font-medium text-ivory/85">
            Code postal du chantier
          </label>
          <input
            id={`${id}-cp`}
            name="postalCode"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            placeholder="13100"
            aria-invalid={errors.postalCode ? true : undefined}
            aria-describedby={errors.postalCode ? `${id}-cp-err` : undefined}
          />
          {errors.postalCode ? (
            <p id={`${id}-cp-err`} className="mt-1.5 text-sm text-sun">
              {errors.postalCode}
            </p>
          ) : null}
        </div>

        <Button type="submit" size="lg" className="w-full lg:mt-[1.65rem] lg:w-auto">
          Continuer <ArrowRight aria-hidden />
        </Button>
      </div>
    </form>
  );
}
