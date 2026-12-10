import { z } from "zod";

export const TODO_PREFIX = "TODO_";

/** Constante de donnée manquante : tolérée en maquette, bloquante en production. */
export function todo(label: string): `TODO_${string}` {
  return `${TODO_PREFIX}${label}`;
}

export function isTodo(value: string): boolean {
  return value.startsWith(TODO_PREFIX);
}

/** Renvoie la valeur, ou `null` si elle est encore à compléter (pour masquer la ligne à l'écran). */
export function realValue<T extends string>(value: T | undefined): T | null {
  return value === undefined || isTodo(value) ? null : value;
}

const todoString = z.string().startsWith(TODO_PREFIX);
const orTodo = <T extends z.ZodType<string>>(schema: T) => z.union([todoString, schema]);

/** Image préparée par `npm run assets:photos` (public/img/photos/<slug>-<largeur>.avif|webp). */
const photoSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  alt: z.string().min(5),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type PhotoConfig = z.infer<typeof photoSchema>;

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "couleur #RRGGBB attendue");

const brandColorsSchema = z.object({
  ivory: hexColor,
  stone: hexColor,
  olive: hexColor,
  terracotta: hexColor,
  sun: hexColor,
});
export type BrandColors = z.infer<typeof brandColorsSchema>;

const serviceSchema = z.object({
  /** Identifiant du savoir-faire, aussi adresse de sa page (`/<slug>`) et valeur du formulaire. */
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  /** Matériau ou famille d'ouvrage, en petites capitales au-dessus du titre. */
  kicker: z.string().min(2),
  intro: z.string().min(10),
  /** Caractéristiques : des liens vers la page du savoir-faire. */
  highlights: z.array(z.string().min(2)).min(1),
  /** Photo de fond de la carte (fichiers fabriqués par `npm run assets:photos`). */
  photo: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    alt: z.string().min(5),
    objectPosition: z.string().optional(),
  }),
});
export type ServiceConfig = z.infer<typeof serviceSchema>;

/** Atelier partenaire : le site ne cite que sa région, jamais le nom du fabricant. */
const supplierSchema = z.object({
  region: z.string().min(2),
  /** Position approximative pour la carte. */
  lat: z.number().min(41).max(52),
  lon: z.number().min(-5.5).max(10),
  description: z.string().min(10),
});
export type SupplierConfig = z.infer<typeof supplierSchema>;

export const siteConfigSchema = z.object({
  /**
   * Mode maquette : affiche les contenus d'exemple (réalisations illustrées).
   * À passer à `false` pour le site client : ces contenus sont alors masqués sur le site publié.
   */
  demo: z.boolean(),
  brand: z.object({
    name: z.string().min(2),
    legalName: orTodo(z.string().min(2)),
    tagline: z.string().min(2),
    description: z.string().min(20).max(160),
    colors: brandColorsSchema,
  }),
  contact: z.object({
    phone: z.object({
      display: orTodo(z.string().min(6)),
      /** Format international sans espaces, ex. +33442000000 */
      e164: orTodo(z.string().regex(/^\+\d{9,15}$/)),
    }),
    email: orTodo(z.email()),
    address: z
      .object({
        street: orTodo(z.string().min(2)),
        postalCode: orTodo(z.string().regex(/^\d{5}$/)),
        city: orTodo(z.string().min(2)),
      })
      .optional(),
    hours: orTodo(z.string().min(2)).optional(),
    googleBusinessUrl: orTodo(z.url()).optional(),
  }),
  area: z.object({
    baseCity: z.string().min(2),
    /** Départements desservis (le premier est celui de l'atelier). */
    departments: z.array(z.string().min(2)).min(1),
    region: z.string().min(2),
    priorityCities: z.array(z.string().min(2)).min(1),
  }),
  certifications: z.object({
    decennale: z.object({ enabled: z.boolean() }),
  }),
  legal: z.object({
    legalForm: orTodo(z.string().min(2)),
    capital: orTodo(z.string().min(2)).optional(),
    siret: orTodo(z.string().regex(/^(?:\d ?){14}$|^(?:\d ?){9}$/)),
    registration: orTodo(z.string().min(2)).optional(),
    vat: orTodo(z.string().min(2)).optional(),
    /** Siège social, s'il diffère de l'adresse d'accueil du public (`contact.address`). */
    headOffice: orTodo(z.string().min(2)).optional(),
    publicationDirector: orTodo(z.string().min(2)),
    mediator: z.object({ name: orTodo(z.string().min(2)), url: orTodo(z.url()) }).optional(),
    insurer: orTodo(z.string().min(2)).optional(),
    host: z.object({
      name: z.string().min(2),
      address: z.string().min(5),
      website: z.url(),
    }),
  }),
  promise: z.object({
    callbackDelay: orTodo(z.string().min(2)),
  }),
  hero: z.object({
    /**
     * Photo du hero (fichiers fabriqués par `npm run assets:photos`, format 1672 x 941) et point de
     * la photo gardé au centre sur mobile (0 = gauche, 1 = droite).
     */
    photo: photoSchema.extend({ focusX: z.number().min(0).max(1) }),
  }),
  services: z.array(serviceSchema).min(1),
  suppliers: z.object({
    /** Image de carte fournie par le client (chemin sous /public). `null` : carte vectorielle intégrée. */
    mapImage: photoSchema.nullable(),
    partners: z.array(supplierSchema).min(1),
  }),
  nav: z.object({
    links: z.array(z.object({ label: z.string(), href: z.string().min(1) })),
    quoteLabel: z.string(),
    quoteHref: z.string().startsWith("/"),
    callLabel: z.string(),
  }),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type SiteConfigInput = z.input<typeof siteConfigSchema>;

/** Chemins (ex. `contact.phone.display`) de toutes les valeurs encore à compléter. */
export function findTodos(value: unknown, path = ""): string[] {
  if (typeof value === "string") return isTodo(value) ? [path] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => findTodos(v, `${path}[${i}]`));
  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => findTodos(v, path ? `${path}.${k}` : k));
  }
  return [];
}

/** Valide la config ; en production, refuse toute constante `todo()` restante. */
export function defineSiteConfig(
  input: SiteConfigInput,
  options: { production: boolean },
): SiteConfig {
  const config = siteConfigSchema.parse(input);
  if (options.production) {
    const pending = findTodos(config);
    if (pending.length > 0) {
      throw new Error(
        `site.config.ts : ${pending.length} donnée(s) à compléter avant la mise en production :\n- ${pending.join("\n- ")}`,
      );
    }
  }
  return config;
}
