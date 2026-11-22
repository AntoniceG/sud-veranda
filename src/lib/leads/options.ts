import { siteConfig } from "@/config/site.config";

export interface ProjectTypeOption {
  value: string;
  label: string;
}

/** Types de projet proposés : chaque savoir-faire de la config, puis « Je ne sais pas encore ». */
export function getProjectTypeOptions(): ProjectTypeOption[] {
  return [
    ...siteConfig.services.map((service) => ({ value: service.slug, label: service.title })),
    { value: "autre", label: "Je ne sais pas encore" },
  ];
}

export function getProjectTypeLabel(value: string): string {
  return getProjectTypeOptions().find((option) => option.value === value)?.label ?? value;
}

/** Référence lisible d'un lead : SV-2026-0042. */
export function formatLeadRef(refNumber: number, createdAt: string): string {
  const year = new Date(createdAt).getFullYear();
  return `SV-${year}-${String(refNumber).padStart(4, "0")}`;
}
