import {
  Armchair,
  Blinds,
  CarFront,
  CloudRain,
  Hammer,
  House,
  Layers,
  Lightbulb,
  PaintRoller,
  Ruler,
  Sun,
  SunDim,
  ThermometerSun,
  Trees,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { FaqItem } from "@/lib/v2/faq";
import { METHODE, type MethodeStep } from "@/lib/v2/methode";

/** Titre de section : début en terracotta, fin mise en olive (balise <em>). */
export interface Titre {
  debut: string;
  fin: string;
}

export interface Atout {
  icon: LucideIcon;
  title: string;
  text: string;
}

export interface SavoirFaire {
  slug: string;
  /** Description de la page pour Google et les partages. */
  metaDescription: string;
  /** Titre principal (h1) en deux lignes : la seconde en jaune soleil. */
  hero: { line1: string; line2: string };
  intro: {
    eyebrow: string;
    title: Titre;
    paragraphs: readonly string[];
    photo: { slug: string; alt: string; objectPosition?: string };
  };
  atouts: { title: Titre; items: readonly Atout[] };
  /** Photos reprises de realisations.ts, par leur slug. */
  gallery: { title: Titre; photos: readonly string[] };
  methode: readonly MethodeStep[];
  faq: { title: Titre; items: readonly FaqItem[] };
  cta: Titre;
}

/** Les quatre étapes de l'accueil, avec un texte et des photos propres au savoir-faire. */
function steps(overrides: readonly Partial<MethodeStep>[]): MethodeStep[] {
  return METHODE.map((step, index) => ({ ...step, ...overrides[index] }));
}

/**
 * Contenu des trois pages de savoir-faire. Textes rédigés pour la maquette, à faire valider par le
 * client (TODO_CLIENT.md) : volontairement sans prix, délai ni performance chiffrée, et les règles
 * d'urbanisme sont données « en règle générale ».
 */
export const SAVOIR_FAIRE: readonly SavoirFaire[] = [
  {
    slug: "extensions-bois",
    metaDescription:
      "Extensions et vérandas en bois sur mesure en Provence : une vraie pièce isolée, raccordée à votre maison. Étude à domicile gratuite.",
    hero: { line1: "Extensions bois,", line2: "la chaleur en plus." },
    intro: {
      eyebrow: "Le choix du bois",
      title: { debut: "Une pièce qui semble", fin: "avoir toujours été là." },
      paragraphs: [
        "Le bois a une présence que l'on sent en entrant : une charpente visible, une matière chaude sous la lumière, une pièce qui accueille avant même d'être meublée.",
        "La structure est en bois ; le chéneau et les baies sont en aluminium. Votre extension est dessinée à partir de la maison : hauteur des ouvertures, pente de la toiture, teintes. Elle est isolée et raccordée à la bâtisse pour vivre au même rythme que le reste.",
      ],
      photo: {
        slug: "veranda-lumiere",
        alt: "Salon sous un plafond en bois, ouvert sur la terrasse par de grandes baies coulissantes",
        objectPosition: "55% 50%",
      },
    },
    atouts: {
      title: { debut: "Ce que le bois", fin: "change chez vous." },
      items: [
        {
          icon: Trees,
          title: "La matière",
          text: "Une structure que l'on peut laisser apparente, avec son veinage et sa teinte.",
        },
        {
          icon: ThermometerSun,
          title: "Le confort",
          text: "Le bois conduit peu la chaleur : avec un vitrage et une toiture adaptés, la pièce se vit en toute saison.",
        },
        {
          icon: House,
          title: "Le raccord",
          text: "Toiture, façade, seuils : la liaison avec la maison existante est étudiée sur place.",
        },
        {
          icon: Layers,
          title: "La toiture",
          text: "Isolée, vitrée ou mixte, selon l'orientation et la lumière que vous voulez garder.",
        },
        {
          icon: PaintRoller,
          title: "Les finitions",
          text: "Bois naturel ou peint, teinte des baies et du chéneau : tout se choisit avec vous et selon les règles de votre commune.",
        },
        {
          icon: Ruler,
          title: "Le sur-mesure",
          text: "Dimensions, ouvertures et formes suivent votre façade, pas un catalogue.",
        },
      ],
    },
    gallery: {
      title: { debut: "Des ambiances", fin: "pour vous projeter." },
      photos: ["veranda-lumiere", "bastide-provencale", "veranda-luberon"],
    },
    methode: steps([
      {},
      {},
      {
        text: "Votre extension est fabriquée sur mesure, à vos cotes. Pendant ce temps, vous gardez le même interlocuteur.",
      },
      {},
    ]),
    faq: {
      title: { debut: "Le bois,", fin: "vos questions." },
      items: [
        {
          question: "Une véranda en bois demande-t-elle beaucoup d'entretien ?",
          answer:
            "Le chéneau et les baies, en aluminium, se contentent d'un nettoyage régulier et d'un contrôle des joints. La structure en bois demande plus d'attention : sur ses parties exposées, la lasure ou la peinture se renouvelle périodiquement, à un rythme qui dépend du soleil et de la pluie. Nous vous indiquons ce qui convient à la finition retenue.",
        },
        {
          question: "Bois ou aluminium : comment choisir ?",
          answer:
            "Une véranda bois associe les deux : une structure en bois, pour la chaleur du matériau et une charpente que l'on a envie de montrer, avec un chéneau et des baies en aluminium. Une véranda tout aluminium offre des profilés plus fins et un entretien réduit. Le style de la maison, l'exposition et votre goût pour l'entretien orientent le choix : nous en parlons lors de l'étude.",
        },
        {
          question: "Une extension en bois est-elle habitable toute l'année ?",
          answer:
            "Oui, lorsqu'elle est conçue comme une pièce de vie : toiture et soubassements isolés, vitrage performant, chauffage et protection solaire adaptés. Ces choix sont dimensionnés selon l'orientation de votre maison.",
        },
        {
          question: "Faut-il un permis de construire ?",
          answer:
            "En règle générale, entre 5 et 20 m² une déclaration préalable de travaux suffit ; au-delà, un permis de construire peut être nécessaire, avec un seuil porté à 40 m² sous conditions dans les zones urbaines d'un PLU. Les règles dépendent de votre commune : nous les vérifions avec vous et préparons le dossier.",
        },
        {
          question: "Peut-on la construire sur une terrasse existante ?",
          answer:
            "C'est possible si la terrasse peut porter l'ouvrage. La dalle, l'étanchéité et les fondations sont contrôlées lors de l'étude ; si elles ne conviennent pas, nous vous proposons la solution à mettre en œuvre.",
        },
        {
          question: "Le bois s'accorde-t-il avec une maison en pierre ou enduite ?",
          answer:
            "Oui, à condition de soigner les proportions et la teinte. Une finition naturelle réchauffe une façade claire ; une finition peinte peut reprendre la couleur des volets pour se fondre dans l'ensemble.",
        },
      ],
    },
    cta: { debut: "Votre future pièce", fin: "commence par une visite." },
  },
  {
    slug: "verandas-aluminium",
    metaDescription:
      "Vérandas en aluminium sur mesure en Provence : pièce de vie toute l'année ou espace de demi-saison, profilés fins et grandes baies. Étude gratuite.",
    hero: { line1: "Pièces de vie et demi-saison,", line2: "ouvertes sur la lumière." },
    intro: {
      eyebrow: "Deux façons d'en profiter",
      title: { debut: "Une pièce de plus,", fin: "à votre rythme." },
      paragraphs: [
        "La pièce de vie se pense comme le reste de la maison : isolée, chauffée, protégée du soleil d'été. On y installe le salon, la table de famille ou la cuisine.",
        "La pièce de demi-saison est plus simple : elle prolonge les beaux jours, du début du printemps à la fin de l'automne, avec de grandes baies que l'on ouvre sur le jardin.",
      ],
      photo: {
        slug: "veranda-collines",
        alt: "Véranda en aluminium au toit vitré, salle à manger et salon ouverts sur la terrasse",
        objectPosition: "45% 50%",
      },
    },
    atouts: {
      title: { debut: "De la finesse,", fin: "et beaucoup de ciel." },
      items: [
        {
          icon: Layers,
          title: "Des profilés fins",
          text: "L'aluminium porte de grandes surfaces vitrées et laisse la vue au premier plan.",
        },
        {
          icon: Sun,
          title: "La toiture",
          text: "Vitrée pour la lumière, isolée pour le confort, ou les deux avec un puits de jour.",
        },
        {
          icon: Wind,
          title: "Les ouvertures",
          text: "Coulissants, portes et ouvrants placés pour faire circuler l'air.",
        },
        {
          icon: Blinds,
          title: "La protection solaire",
          text: "Stores, vitrage à contrôle solaire ou brise-soleil, selon l'exposition.",
        },
        {
          icon: PaintRoller,
          title: "Les teintes",
          text: "La couleur des profilés s'accorde à vos menuiseries et aux règles de la commune.",
        },
        {
          icon: Armchair,
          title: "L'usage d'abord",
          text: "Salon, repas, cuisine ouverte : le plan part de ce que vous voulez y vivre.",
        },
      ],
    },
    gallery: {
      title: { debut: "Pièce par pièce,", fin: "laissez-vous tenter." },
      photos: [
        "veranda-collines",
        "maison-familiale",
        "veranda-anthracite",
        "villa-cubique-bassin",
        "villa-veranda-vitree",
      ],
    },
    methode: steps([{}, {}, {}, {}]),
    faq: {
      title: { debut: "Toute l'année", fin: "ou aux beaux jours ?" },
      items: [
        {
          question: "Quelle différence entre une pièce de vie et une véranda de demi-saison ?",
          answer:
            "La pièce de vie est isolée et chauffée pour être occupée toute l'année, comme les autres pièces. La véranda de demi-saison n'a pas ce niveau d'équipement : on en profite quand le temps s'y prête, du printemps à l'automne et lors des belles journées d'hiver.",
        },
        {
          question: "Comment éviter la surchauffe en été ?",
          answer:
            "En traitant la toiture et l'orientation dès le dessin : vitrage à contrôle solaire ou toiture isolée, stores, brise-soleil et ouvrants hauts et bas pour évacuer l'air chaud. Dans le Sud, c'est un point que nous étudions avant tout le reste.",
        },
        {
          question: "Toit vitré ou toit isolé ?",
          answer:
            "Le toit vitré donne le maximum de lumière et la sensation d'être dehors. Le toit isolé apporte plus de confort thermique et acoustique. Un toit isolé percé d'un puits de lumière combine les deux.",
        },
        {
          question: "Peut-on transformer plus tard une pièce de demi-saison en pièce de vie ?",
          answer:
            "Cela dépend de la structure, du vitrage, de la dalle et des règles d'urbanisme. C'est plus simple si ce projet est connu dès le départ : dites-le-nous pendant l'étude.",
        },
        {
          question: "L'aluminium isole-t-il bien ?",
          answer:
            "Le métal seul conduit la chaleur. Les profilés à rupture de pont thermique intercalent un isolant entre l'intérieur et l'extérieur ; associés à un vitrage performant, ils conviennent à une pièce de vie.",
        },
        {
          question: "Quelles démarches en mairie ?",
          answer:
            "Une véranda crée de la surface : selon sa taille et votre commune, il faut une déclaration préalable ou un permis de construire. Nous vérifions votre situation et montons le dossier à votre place.",
        },
      ],
    },
    cta: { debut: "Et si vos repas", fin: "se prenaient sous le ciel ?" },
  },
  {
    slug: "pergolas-carports",
    metaDescription:
      "Pergolas bioclimatiques à lames orientables et carports sur mesure en Provence, pour la terrasse et la voiture. Étude à domicile gratuite.",
    hero: { line1: "Pergolas et carports,", line2: "l'ombre sur mesure." },
    intro: {
      eyebrow: "Dehors, mais à l'abri",
      title: { debut: "La terrasse", fin: "que l'on ne quitte plus." },
      paragraphs: [
        "La pergola bioclimatique couvre la terrasse avec des lames orientables. On les incline pour laisser passer la lumière, on les ferme pour faire de l'ombre ou s'abriter d'une averse.",
        "Adossée à la maison ou posée seule dans le jardin, elle est dimensionnée pour votre terrasse et son exposition. Et pour la voiture, le carport reprend les mêmes lignes.",
      ],
      photo: {
        slug: "pergola-villa-blanche",
        alt: "Grande table sous une pergola à lames claires, au bord d'une villa blanche",
        objectPosition: "62% 50%",
      },
    },
    atouts: {
      title: { debut: "Le soleil,", fin: "à votre convenance." },
      items: [
        {
          icon: SunDim,
          title: "Lames orientables",
          text: "Quelques degrés suffisent pour passer de la pleine lumière à l'ombre.",
        },
        {
          icon: Wind,
          title: "L'air circule",
          text: "Entrouvertes, les lames laissent s'échapper la chaleur accumulée.",
        },
        {
          icon: CloudRain,
          title: "Les averses",
          text: "Fermées, elles protègent la table et le salon d'une pluie courante.",
        },
        {
          icon: Lightbulb,
          title: "Les options",
          text: "Éclairage, stores latéraux ou motorisation : à étudier selon vos usages.",
        },
        {
          icon: CarFront,
          title: "Le carport",
          text: "Un abri ouvert qui garde la voiture du soleil, de la pluie et des feuilles.",
        },
        {
          icon: Hammer,
          title: "L'implantation",
          text: "Adossé ou autoportant : les appuis et la dalle sont vérifiés avant la pose.",
        },
      ],
    },
    gallery: {
      title: { debut: "Des étés", fin: "qui durent plus longtemps." },
      photos: ["pergola-graphite", "pergola-villa-blanche"],
    },
    methode: steps([
      {
        text: "Un conseiller passe à la maison : orientation, vents, sol, emplacement de la terrasse ou de la voiture. Il prend les mesures et vous conseille, gratuitement et sans engagement.",
        photo: {
          slug: "pergola-graphite",
          alt: "Salon d'extérieur sous une pergola graphite à lames orientables",
        },
      },
      {
        photo: {
          slug: "pergola-villa-blanche",
          alt: "Table dressée sous une pergola à lames claires",
          objectPosition: "68% 50%",
        },
      },
      {
        text: "Votre pergola ou votre carport est fabriqué à vos cotes. Pendant ce temps, vous gardez le même interlocuteur.",
        photo: {
          slug: "pergola-graphite",
          alt: "Lames orientables d'une pergola graphite vues de face",
          objectPosition: "20% 20%",
        },
      },
      {
        text: "Notre équipe installe, règle les lames et nettoie. Nous réceptionnons le chantier ensemble.",
        photo: {
          slug: "pergola-villa-blanche",
          alt: "Terrasse couverte par une pergola claire devant de grandes baies",
          objectPosition: "25% 50%",
        },
      },
    ]),
    faq: {
      title: { debut: "Pergola, carport :", fin: "les réponses." },
      items: [
        {
          question: "Qu'est-ce qu'une pergola bioclimatique ?",
          answer:
            "C'est une pergola dont le toit est formé de lames que l'on oriente. En réglant leur angle, on dose la lumière, l'ombre et la ventilation sous la structure, sans climatisation.",
        },
        {
          question: "Une pergola protège-t-elle vraiment de la pluie ?",
          answer:
            "Lames fermées, elle abrite d'une pluie courante et l'eau est évacuée par la structure. Elle reste un espace extérieur : avec du vent ou un orage violent, de l'eau peut entrer par les côtés.",
        },
        {
          question: "Véranda ou pergola : que choisir ?",
          answer:
            "La véranda est une pièce fermée, isolée, utilisable toute l'année. La pergola est un espace extérieur couvert : elle donne de l'ombre et de l'air, mais n'isole pas.",
        },
        {
          question: "Faut-il une autorisation pour une pergola ou un carport ?",
          answer:
            "En règle générale, jusqu'à 5 m² d'emprise au sol aucune formalité n'est demandée hors secteur protégé ; au-delà, une déclaration préalable, voire un permis de construire pour les grandes surfaces. Les règles dépendent de votre commune : nous les vérifions avec vous.",
        },
        {
          question: "Que se passe-t-il par grand vent, avec le mistral ?",
          answer:
            "La structure et ses fixations sont choisies selon l'exposition du terrain. Les consignes de position des lames et de repli des stores varient d'un modèle à l'autre : elles vous sont expliquées à la pose.",
        },
        {
          question: "Un carport peut-il être adossé à la maison ?",
          answer:
            "Oui, comme il peut être posé seul dans l'allée. L'étude détermine la meilleure implantation selon la façade, la pente du terrain, l'évacuation de l'eau et les manœuvres du véhicule.",
        },
      ],
    },
    cta: { debut: "Où voulez-vous", fin: "de l'ombre cet été ?" },
  },
];

export function savoirFaireBySlug(slug: string): SavoirFaire {
  const content = SAVOIR_FAIRE.find((candidate) => candidate.slug === slug);
  if (!content) throw new Error(`Page de savoir-faire sans contenu : ${slug}`);
  return content;
}
