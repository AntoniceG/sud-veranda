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
        "Vérandas et extensions de maison sur mesure en Provence. Étude à domicile, démarches administratives et pose par un seul interlocuteur. Étude gratuite.",
      colors: {
        ivory: "#F8F3E9",
        stone: "#E8DFD0",
        olive: "#292D24",
        terracotta: "#A94725",
        sun: "#E4B342",
      },
    },
    contact: {
      // Téléphone et adresse : ceux de la fiche Google de l'entreprise. L'e-mail est un exemple.
      phone: { display: "04 42 75 51 58", e164: "+33442755158" },
      email: "contact@sud-veranda.example",
      address: {
        street: "Le Petit Péage, 554 route de Calas (CD543)",
        postalCode: "13170",
        city: "Les Pennes-Mirabeau",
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
      // Logo du territoire français fourni par le client : { src: "/img/…", alt: "…" }.
      madeInFrance: { logo: null },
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
        width: 1672,
        height: 941,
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
        slug: "pergolas",
        title: "Pergolas bioclimatiques",
        iconKey: "pergola",
        intro:
          "Des lames orientables qui règlent l'ombre et la ventilation : une terrasse à vivre, protégée du soleil comme de la pluie.",
        highlights: ["Lames orientables", "Aluminium", "Sur mesure"],
      },
    ],
    suppliers: {
      // Carte en relief fournie par le client (design-v2/photos-source/carte-france.png, fond
      // retiré par `npm run assets:photos`). `null` : carte vectorielle intégrée.
      mapImage: {
        slug: "carte-france",
        alt: "Carte de France en relief : ateliers Alu Glass en Normandie et Vérandas Leymarie en Haute-Savoie, reliés à Sud Véranda à Plan de Campagne",
        width: 1402,
        height: 1122,
      },
      partners: [
        {
          name: "Alu Glass",
          region: "Normandie",
          lat: 49.1,
          lon: 0.35,
          description:
            "Alu Glass fabrique vérandas et menuiseries en aluminium : des profilés fins pour de grandes surfaces vitrées et des lignes actuelles.",
        },
        {
          name: "Vérandas Leymarie",
          region: "Haute-Savoie",
          lat: 46.0,
          lon: 6.4,
          description:
            "Vérandas Leymarie réalise des vérandas sur mesure, en aluminium ou en bois, conçues pour tenir face aux conditions de montagne.",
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
      quoteLabel: "Étude gratuite",
      quoteHref: "/devis",
      callLabel: "Appeler",
    },
  },
  { production: env.isProduction },
);
