import { env } from "./env";
import { defineSiteConfig, todo } from "./site.schema";

/**
 * SEUL fichier d'identité à modifier pour réutiliser le template sur une autre entreprise
 * (puis les logos dans public/img, les photos, et les textes dans src/lib/v2/).
 * Les valeurs `todo(...)` sont listées dans TODO_CLIENT.md ; le build de production
 * (SITE_ENV=production) échoue tant qu'il en reste.
 */
export const siteConfig = defineSiteConfig(
  {
    // Maquette présentée à un prospect : contenus d'exemple visibles. Passer à false pour le client.
    demo: true,
    brand: {
      name: "Sud Véranda",
      legalName: todo("raison sociale"),
      tagline: "L'art de vivre, la lumière en plus.",
      description:
        "Vérandas et extensions de maison sur mesure en Provence. Étude à domicile, démarches administratives et pose par un seul interlocuteur. Devis gratuit.",
      colors: {
        ivory: "#F8F3E9",
        stone: "#E8DFD0",
        olive: "#292D24",
        terracotta: "#A94725",
        sun: "#E4B342",
      },
    },
    contact: {
      // Coordonnées d'exemple (maquette) : à remplacer par celles du client.
      phone: { display: "04 42 00 00 00", e164: "+33442000000" },
      email: "contact@sud-veranda.example",
      address: {
        street: todo("adresse du siège"),
        postalCode: todo("code postal"),
        city: "Plan-de-Campagne",
      },
    },
    area: {
      baseCity: "Plan-de-Campagne",
      department: "Bouches-du-Rhône",
      region: "Provence",
      priorityCities: [
        "Aix-en-Provence",
        "Marseille",
        "Aubagne",
        "Salon-de-Provence",
        "Vitrolles",
        "La Ciotat",
        "Martigues",
        "Pertuis",
      ],
    },
    certifications: {
      decennale: { enabled: true },
    },
    legal: {
      legalForm: todo("forme juridique"),
      siret: todo("SIRET"),
      publicationDirector: todo("directeur de la publication"),
      host: {
        name: "Vercel Inc.",
        address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
        website: "https://vercel.com",
      },
    },
    promise: { callbackDelay: "sous 24 h ouvrées" },
    hero: {
      // Photo d'une extension vitrée sur bastide provençale (design-v2/photos-source/hero.png).
      photo: {
        slug: "hero",
        alt: "Extension vitrée d'une bastide provençale, entre oliviers, cyprès et lavande, éclairée par le soleil",
        focusX: 0.62,
      },
    },
    services: [
      {
        slug: "verandas",
        title: "Vérandas sur mesure",
        iconKey: "veranda",
        intro:
          "Aluminium ou bois, toit vitré ou plein : une pièce de vie baignée de lumière, dessinée pour l'architecture de votre maison.",
        highlights: ["Aluminium", "Bois", "Toit vitré ou isolé", "Sur mesure"],
      },
      {
        slug: "extensions",
        title: "Extensions de maison",
        iconKey: "extension",
        intro:
          "Gagnez une chambre, un séjour ou une cuisine ouverte sans déménager, avec une extension qui se fond dans la bâtisse existante.",
        highlights: ["Toit plat ou deux pentes", "Raccord à l'existant", "Clés en main"],
      },
      {
        slug: "verrieres",
        title: "Verrières & menuiseries alu",
        iconKey: "verriere",
        intro:
          "Verrières d'intérieur, grandes baies coulissantes et menuiseries aluminium aux profilés fins pour laisser entrer le soleil du Sud.",
        highlights: ["Profilés fins", "Grandes baies", "Verrières d'atelier"],
      },
    ],
    suppliers: {
      // Carte réalisée par le client : la déposer dans public/img/ et renseigner { src, alt } ici.
      mapImage: null,
      partners: [
        {
          name: "Alu Glass",
          region: "Normandie",
          lat: 49.1,
          lon: 0.35,
          description:
            "Fabricant français de vérandas et de menuiseries aluminium. Profilés fins, grandes portées, finitions soignées pour les lignes contemporaines.",
        },
        {
          name: "Vérandas Leymarie",
          region: "Haute-Savoie",
          lat: 46.0,
          lon: 6.4,
          description:
            "Fabricant de vérandas sur mesure, en aluminium comme en bois. Un savoir-faire alpin, rompu aux climats exigeants.",
        },
      ],
    },
    nav: {
      links: [
        { label: "Réalisations", href: "/#realisations" },
        { label: "Savoir-faire", href: "/#expertises" },
        { label: "Nos ateliers", href: "/#ateliers" },
        { label: "Votre projet", href: "/#methode" },
        { label: "Questions", href: "/#faq" },
      ],
      quoteLabel: "Devis gratuit",
      quoteHref: "/devis",
      callLabel: "Appeler",
    },
  },
  { production: env.isProduction },
);
