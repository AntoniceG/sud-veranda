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

export const PERGOLA_SCENE: Scene = {
  id: "lames",
  eyebrow: "Lames orientables",
  title: { debut: "Un geste,", fin: "et la terrasse change." },
  objectPosition: "50% 50%",
  states: [
    {
      label: "Lames ouvertes",
      slug: "pergola-graphite",
      alt: "Pergola graphite aux lames ouvertes, le soleil dessine des rayures sur la terrasse",
      texts: [
        {
          title: "La lumière entre",
          text: "Les lames inclinées laissent passer le soleil et circuler l'air.",
        },
      ],
    },
    {
      label: "Lames fermées",
      slug: "pergola-fermee",
      alt: "La même pergola lames fermées : le salon d'extérieur est à l'ombre",
      texts: [
        {
          title: "L'ombre, partout",
          text: "Aux heures les plus chaudes, le salon d'été reste à l'abri du soleil.",
        },
      ],
    },
    {
      label: "Sous l'averse",
      slug: "pergola-averse",
      alt: "La même pergola sous une averse du soir, salon au sec et lumières allumées",
      texts: [
        {
          title: "La soirée continue",
          text: "Lames fermées, elle protège d'une pluie courante : on reste dehors.",
        },
      ],
    },
  ],
};

/** « Extensions bois » : de la terrasse à la pièce, au fil du défilement. */
export const BUILD_STEPS = [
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
    slug: "bois-fini",
    alt: "Véranda terminée aux poteaux en bois, salon éclairé et baies ouvertes",
    title: "Votre pièce de plus",
    text: "Baies et chéneau en aluminium posés sur le bois : il ne reste qu'à s'installer.",
  },
] as const;
