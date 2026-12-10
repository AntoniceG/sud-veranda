import { env } from "./env";
import { defineSiteConfig } from "./site.schema";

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
      legalName: "SUD-VERANDA",
      tagline: "La liberté par l’extension",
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
      // Téléphone et adresse : ceux de la fiche Google de l'entreprise. E-mail fourni par le client.
      phone: { display: "04 42 75 51 58", e164: "+33442755158" },
      email: "contact@sud-veranda.com",
      address: {
        street: "Le Petit Péage, 554 route de Calas (CD543)",
        postalCode: "13170",
        city: "Les Pennes-Mirabeau",
      },
    },
    area: {
      baseCity: "Plan-de-Campagne",
      departments: ["Bouches-du-Rhône", "Var", "Vaucluse"],
      region: "Provence",
      // Villes repérées sur les cartes de la zone d'intervention (src/lib/v2/departements.ts).
      priorityCities: [
        "Marseille",
        "Aix-en-Provence",
        "Aubagne",
        "Martigues",
        "Arles",
        "Istres",
        "Toulon",
        "La Seyne-sur-Mer",
        "Hyères",
        "Draguignan",
        "Fréjus",
        "Saint-Raphaël",
        "Avignon",
        "Orange",
        "Carpentras",
        "L’Isle-sur-la-Sorgue",
        "Cavaillon",
        "Pertuis",
      ],
    },
    certifications: {
      decennale: { enabled: true },
    },
    legal: {
      legalForm: "SAS (société par actions simplifiée)",
      capital: "20 000 €",
      siret: "924 916 158 00026",
      registration: "RCS Aix-en-Provence 924 916 158",
      vat: "FR48924916158",
      headOffice: "543 avenue du Plan de Campagne, Zone commerciale Sud, 13170 Les Pennes-Mirabeau",
      publicationDirector: "Olivier Lesecq",
      host: {
        name: "Vercel Inc.",
        address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
        website: "https://vercel.com",
      },
    },
    promise: { callbackDelay: "sous 48 h ouvrées" },
    hero: {
      // Photo d'une extension vitrée sur bastide provençale (design-v2/photos-source/hero.png).
      photo: {
        slug: "hero",
        alt: "Extension vitrée d’une bastide provençale, entre oliviers, cyprès et lavande, éclairée par le soleil",
        width: 1672,
        height: 941,
        focusX: 0.62,
      },
    },
    // Les trois savoir-faire : une carte chacun sur l'accueil et une page (`/<slug>`, provisoire).
    services: [
      {
        slug: "extensions-bois",
        title: "Extensions bois",
        kicker: "Vérandas bois",
        intro:
          "Une véranda en bois qui prolonge la maison : la chaleur du matériau, une vraie pièce isolée, raccordée à la bâtisse existante.",
        highlights: ["Véranda bois", "Pièce isolée", "Raccord à l’existant", "Sur mesure"],
        photo: {
          slug: "veranda-lumiere",
          alt: "Véranda au plafond de bois ouverte sur le jardin, salon clair sous les poutres",
          objectPosition: "60% 50%",
        },
      },
      {
        slug: "verandas-aluminium",
        title: "Pièces de vie et demi-saison",
        kicker: "Vérandas aluminium",
        intro:
          "Une pièce à vivre toute l’année, ou un espace de demi-saison pour profiter du jardin dès le printemps : des profilés fins et de grandes baies.",
        highlights: ["Aluminium", "Pièce de vie", "Demi-saison", "Toit vitré ou isolé"],
        photo: {
          slug: "veranda-collines",
          alt: "Véranda en aluminium anthracite au toit vitré, salle à manger et salon face aux collines",
          objectPosition: "40% 50%",
        },
      },
      {
        slug: "pergolas-carports",
        title: "Pergolas et carports",
        kicker: "Pergolas bioclimatiques",
        intro:
          "Des lames orientables qui règlent l’ombre et la ventilation de la terrasse, et des carports pour abriter la voiture, sur mesure.",
        highlights: ["Pergola bioclimatique", "Lames orientables", "Carport", "Aluminium"],
        photo: {
          slug: "pergola-graphite",
          alt: "Pergola bioclimatique graphite à lames orientables au-dessus d’un salon de jardin",
          objectPosition: "50% 50%",
        },
      },
    ],
    suppliers: {
      // Carte en relief fournie par le client (design-v2/photos-source/carte-france.png, fond
      // retiré par `npm run assets:photos`). `null` : carte vectorielle intégrée.
      mapImage: {
        slug: "carte-france-v2",
        alt: "Carte de France en relief : ateliers en Normandie et en Haute-Savoie, reliés à Sud Véranda à Plan de Campagne",
        width: 1402,
        height: 1122,
      },
      partners: [
        {
          region: "Normandie",
          lat: 49.1,
          lon: 0.35,
          description:
            "L’atelier de l’aluminium : des vérandas et des menuiseries fabriquées sur mesure, aux profilés fins qui laissent toute leur place aux vitrages. De grandes surfaces lumineuses, des lignes actuelles et un matériau qui demande peu d’entretien.",
        },
        {
          region: "Haute-Savoie",
          lat: 46.0,
          lon: 6.4,
          description:
            "L’atelier du bois, et du bois seulement. Une matière noble et résistante : le bois porte la toiture sans faiblir et traverse les années. Chaud au regard comme au toucher, il isole naturellement, et son veinage fait de chaque charpente un ouvrage unique.",
        },
      ],
    },
    nav: {
      links: [
        { label: "Inspirations", href: "/#realisations" },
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
