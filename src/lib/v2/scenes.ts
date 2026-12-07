/**
 * Mises en scène photo des pages de savoir-faire : une même vue dans plusieurs états, que l'on fait se
 * succéder. Images d'illustration générées à partir des photos du site (design-v2/images-a-generer.md) :
 * pour en changer une, garder exactement le même cadrage.
 */

/** Largeurs fabriquées pour ces grandes images (design-v2/preparer-les-photos.mjs). */
export const SCENE_WIDTHS = [480, 960, 1280, 1672] as const;

export interface SceneState {
  label: string;
  slug: string;
  alt: string;
  /** Une ou deux colonnes de texte sous l'image ; `heading` nomme la colonne quand il y en a deux. */
  texts: readonly { heading?: string; title: string; text: string }[];
}

export interface Scene {
  id: string;
  eyebrow: string;
  title: { debut: string; fin: string };
  /** Point de l'image conservé quand le cadre la recadre (mobile). */
  objectPosition: string;
  states: readonly SceneState[];
}

export const SEASONS_SCENE: Scene = {
  id: "saisons",
  eyebrow: "Au fil de l'année",
  title: { debut: "La même pièce,", fin: "quatre saisons." },
  objectPosition: "38% 50%",
  states: [
    {
      label: "Printemps",
      slug: "collines-printemps",
      alt: "Véranda ouverte sur la terrasse au printemps, jasmin et arbres en fleurs",
      texts: [
        {
          heading: "Pièce de vie",
          title: "Les baies s'ouvrent",
          text: "Le salon et la terrasse ne font plus qu'une seule pièce.",
        },
        {
          heading: "Demi-saison",
          title: "Elle ouvre la saison",
          text: "On y déjeune alors que dehors il fait encore frais.",
        },
      ],
    },
    {
      label: "Été",
      slug: "veranda-collines",
      alt: "Véranda grande ouverte en plein été, face aux collines",
      texts: [
        {
          heading: "Pièce de vie",
          title: "À l'ombre, au frais",
          text: "Stores baissés le jour, ouvrants pour évacuer l'air chaud le soir.",
        },
        {
          heading: "Demi-saison",
          title: "Grande ouverte",
          text: "Elle devient un abri ombragé tourné vers le jardin.",
        },
      ],
    },
    {
      label: "Automne",
      slug: "collines-automne",
      alt: "Véranda dans la lumière dorée d'une fin de journée d'automne",
      texts: [
        {
          heading: "Pièce de vie",
          title: "La lumière dorée",
          text: "On referme les baies et on garde la vue, au centre de la maison.",
        },
        {
          heading: "Demi-saison",
          title: "Elle prolonge l'été",
          text: "Quelques semaines de plus à table, à l'abri du vent et des averses.",
        },
      ],
    },
    {
      label: "Hiver",
      slug: "collines-hiver",
      alt: "Véranda éclairée de l'intérieur un soir d'hiver, baies fermées",
      texts: [
        {
          heading: "Pièce de vie",
          title: "Chauffée et isolée",
          text: "Les baies fermées, la lampe allumée : un salon à part entière.",
        },
        {
          heading: "Demi-saison",
          title: "Les belles journées",
          text: "Sans chauffage dédié, on en profite quand le soleil la réchauffe.",
        },
      ],
    },
  ],
};

/** Une vue qui évolue au défilement (scroll-sequence.tsx). */
export interface Sequence {
  id: string;
  eyebrow: string;
  title: { debut: string; fin: string };
  /** Point de l'image conservé quand le cadre la recadre (mobile). */
  objectPosition: string;
  /** Format du cadre sur mobile (largeur / hauteur) ; il est en 16:9 dès la tablette. */
  ratio: number;
  steps: readonly { slug: string; alt: string; title: string; text: string }[];
}

/** « Extensions bois » : de la terrasse à la pièce. */
export const BUILD_SEQUENCE: Sequence = {
  id: "build",
  eyebrow: "De la terrasse à la pièce",
  title: { debut: "Regardez votre pièce", fin: "prendre forme." },
  // La future véranda est à droite du centre.
  objectPosition: "66% 50%",
  ratio: 4 / 3,
  steps: [
    {
      slug: "bois-terrasse-v2",
      alt: "Façade en pierre aux volets vert pâle et terrasse avant les travaux",
      title: "Votre terrasse",
      text: "On part de la maison telle qu'elle est : façade, sol, exposition.",
    },
    {
      slug: "bois-charpente",
      alt: "Ossature en bois montée contre la façade en pierre",
      title: "La charpente",
      text: "Le bois dessine le volume. C'est le plafond que vous verrez chaque jour.",
    },
    {
      slug: "bois-isolation",
      alt: "Toiture isolée et chéneau en aluminium posés sur la charpente en bois, avant les baies",
      title: "Isolation et chéneau",
      text: "La toiture est isolée et le chéneau en aluminium vient ceinturer la structure.",
    },
    {
      slug: "bois-baies",
      alt: "Véranda vitrée par des baies coulissantes en aluminium, intérieur encore vide",
      title: "Les baies vitrées",
      text: "Les baies en aluminium ferment la pièce sans la couper du jardin.",
    },
    {
      slug: "bois-fini",
      alt: "Véranda terminée aux poteaux en bois, salon éclairé et baies ouvertes",
      title: "La touche finale",
      text: "Mobilier, luminaires, tapis : votre pièce de plus est prête à vivre.",
    },
  ],
};

/** « Pergolas et carports » : la même pergola, du plein soleil à l'averse. Cadrages identiques. */
export const PERGOLA_SEQUENCE: Sequence = {
  id: "lames",
  eyebrow: "Lames et screens",
  title: { debut: "Un geste,", fin: "et la terrasse change." },
  objectPosition: "50% 50%",
  // Presque tout le cliché : les poteaux sont près des bords.
  ratio: 3 / 2,
  steps: [
    {
      slug: "pergola-graphite",
      alt: "Pergola graphite aux lames ouvertes, le soleil dessine des rayures sur la terrasse",
      title: "Lames ouvertes",
      text: "Les lames inclinées laissent passer le soleil et circuler l'air.",
    },
    {
      slug: "pergola-fermee",
      alt: "La même pergola lames fermées : le salon d'extérieur est à l'ombre",
      title: "Lames fermées",
      text: "Aux heures les plus chaudes, le salon d'été reste à l'abri du soleil.",
    },
    {
      slug: "pergola-averse",
      alt: "La même pergola sous une averse du soir, salon au sec et lumières allumées",
      title: "Sous l'averse",
      text: "Lames fermées, elle protège d'une pluie courante : la soirée continue dehors.",
    },
    {
      slug: "pergola-screens",
      alt: "La même pergola avec ses deux stores screen descendus sur les côtés",
      title: "Screens latéraux",
      text: "Les toiles descendent sur les côtés : à l'abri du soleil rasant, du vent et des regards.",
    },
  ],
};
