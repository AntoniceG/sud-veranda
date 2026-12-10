export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * « La véranda en 13 questions » (accueil + données structurées FAQPage). Réponses rédigées pour
 * Sud Véranda, volontairement prudentes : aucun prix ni délai chiffré, et les règles d'urbanisme
 * sont données « en règle générale » (elles dépendent du plan local d'urbanisme de la commune).
 */
export const FAQ: readonly FaqItem[] = [
  {
    question: "Quelles sont les démarches avant de construire une véranda ?",
    answer:
      "Selon la surface créée et l’emplacement, une véranda relève d’une déclaration préalable de travaux ou d’un permis de construire, déposé en mairie. Le plan local d’urbanisme (PLU) de votre commune fixe aussi des règles d’aspect : couleurs, hauteur, implantation par rapport aux limites. En secteur protégé, l’avis de l’architecte des Bâtiments de France s’ajoute. Lors de l’étude, nous vérifions votre situation et nous montons le dossier à votre place.",
  },
  {
    question: "Quelle taille de véranda peut-on installer sans permis de construire ?",
    answer:
      "En règle générale, une véranda de moins de 5 m² est dispensée de formalité, hors zone protégée. Entre 5 et 20 m², une déclaration préalable suffit. Au-delà de 20 m², un permis de construire est en principe nécessaire, sauf en zone urbaine d’un PLU où la déclaration préalable reste possible jusqu’à 40 m², sous conditions. Ces seuils varient selon votre commune et la surface de votre maison : nous les vérifions avec vous avant tout engagement.",
  },
  {
    question: "Faut-il faire appel à un architecte pour construire sa véranda ?",
    answer:
      "Pour un particulier, le recours à un architecte est obligatoire lorsque la surface de plancher totale de la maison, après travaux, dépasse 150 m². En dessous, il n’est pas imposé. Pour un projet courant, nous réalisons nous-mêmes les plans et le dossier de demande ; pour un projet complexe, nous travaillons avec l’architecte de votre choix.",
  },
  {
    question: "Une véranda est-elle une extension de maison ?",
    answer:
      "Oui, au sens administratif : dès qu’elle est fermée, couverte et accolée à la maison, une véranda agrandit votre habitation et suit les mêmes règles qu’une extension (urbanisme, assurance, fiscalité). La différence tient à la construction : une structure légère en aluminium ou en bois, de grandes surfaces vitrées et un chantier plus rapide qu’une extension maçonnée.",
  },
  {
    question: "La véranda compte-t-elle dans la surface habitable ?",
    answer:
      "Une véranda fermée, couverte et d’une hauteur suffisante crée de la surface de plancher. Elle peut entrer dans la surface habitable lorsqu’elle est isolée, chauffée et aménagée comme une pièce de vie ; une véranda non chauffée, de type pièce d’été, est traitée différemment. En cas de vente ou d’assurance, validez le point avec votre notaire ou votre assureur.",
  },
  {
    question: "Comment optimiser les performances thermiques d’une véranda ?",
    answer:
      "Quatre leviers comptent : un vitrage à isolation renforcée, une toiture isolée ou un vitrage de toit à contrôle solaire selon l’orientation, des profilés à rupture de pont thermique et une bonne ventilation. Dans le Sud, la protection contre la chaleur d’été compte autant que l’isolation d’hiver : stores, brise-soleil, ouvrants hauts et bas. Nous dimensionnons chaque choix lors de l’étude, selon l’exposition de votre maison.",
  },
  {
    question: "Véranda sur mesure ou véranda en kit ?",
    answer:
      "Un kit est fabriqué en dimensions standard et se pose souvent soi-même : son prix d’achat est plus bas, mais l’adaptation à votre maison est limitée et la pose engage votre responsabilité. Une véranda sur mesure est dessinée pour votre façade, fabriquée à vos cotes, puis installée par une équipe professionnelle : vos travaux sont alors couverts par la garantie décennale.",
  },
  {
    question: "Véranda ou pergola bioclimatique : que choisir ?",
    answer:
      "La véranda est une pièce fermée, isolée, utilisable toute l’année. La pergola bioclimatique est un espace extérieur couvert : ses lames orientables règlent l’ombre et la ventilation, mais elle n’isole pas. On choisit la véranda pour gagner une pièce de vie, la pergola pour profiter d’une terrasse protégée du soleil et de la pluie. Certaines maisons accueillent les deux.",
  },
  {
    question: "Quelle différence entre une véranda et une verrière ?",
    answer:
      "Une véranda est une pièce complète, construite contre la maison, avec sa propre toiture. Une verrière désigne plutôt un élément vitré : verrière d’atelier entre deux pièces, toit vitré, grande baie. On la retient pour apporter de la lumière à une pièce existante sans créer de surface supplémentaire.",
  },
  {
    question: "Peut-on installer une véranda sur une terrasse ?",
    answer:
      "C’est possible si la terrasse supporte la charge : nous contrôlons la dalle, l’étanchéité et les fondations lors de l’étude. La véranda crée une surface couverte et fermée, donc une démarche en mairie reste nécessaire. L’avantage : on gagne une pièce sans entamer le jardin, sur un sol déjà en place.",
  },
  {
    question: "Quel est le prix d’une véranda au m² ?",
    answer:
      "Le prix dépend de la structure (aluminium, bois ou mixte), de la forme de la toiture, du vitrage, des ouvrants et de l’accès au chantier : sans étude, aucun prix au m² n’est fiable. C’est pourquoi nous établissons, après une visite à domicile, un devis détaillé et gratuit où chaque poste est chiffré, pour que vous puissiez comparer à périmètre égal.",
  },
  {
    question: "Comment aménager une véranda ?",
    answer:
      "Commencez par son usage : salon, salle à manger, coin bureau, jardin d’hiver. Prévoyez des stores ou des rideaux pour l’été, un revêtement de sol résistant à la lumière, du mobilier qui ne craint pas le soleil et des plantes adaptées à la chaleur. Une véranda ouverte sur la maison gagne à garder la même continuité de sol que la pièce voisine.",
  },
  {
    question: "Quel éclairage choisir dans une véranda ?",
    answer:
      "Plusieurs sources plutôt qu’un plafonnier : des suspensions au-dessus de la table, des appliques et des lampes d’appoint pour une lumière douce, chaude et variable. Le soir, les grandes vitres se transforment en miroir : une lumière indirecte limite les reflets et garde la vue sur le jardin. Un éclairage extérieur discret prolonge la pièce vers la terrasse.",
  },
];
