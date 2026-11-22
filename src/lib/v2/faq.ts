export interface FaqItem {
  question: string;
  answer: string;
}

/** Questions fréquentes (accueil + données structurées FAQPage). Réponses volontairement prudentes : le détail dépend de chaque projet. */
export const FAQ: readonly FaqItem[] = [
  {
    question: "Faut-il un permis de construire pour une véranda ou une extension ?",
    answer:
      "Cela dépend de la surface créée et du plan local d'urbanisme de votre commune : une simple déclaration préalable suffit parfois, un permis de construire est nécessaire dans d'autres cas. Nous vérifions votre situation lors de l'étude et nous montons le dossier à votre place.",
  },
  {
    question: "Aluminium ou bois : que choisir ?",
    answer:
      "L'aluminium offre des profilés très fins, de grandes portées et un entretien minimal, pour des lignes contemporaines. Le bois apporte la chaleur d'un matériau naturel, très apprécié sur les bâtisses de caractère. Nous travaillons les deux avec des ateliers français et nous vous conseillons selon votre architecture.",
  },
  {
    question: "Une véranda est-elle vivable en été, avec la chaleur du Sud ?",
    answer:
      "Oui, à condition de bien la concevoir : vitrage à contrôle solaire, toiture adaptée, ventilation, stores ou brise-soleil selon l'orientation. C'est le cœur de notre étude à domicile : une véranda du Sud se pense d'abord pour la chaleur.",
  },
  {
    question: "Combien de temps faut-il entre le premier rendez-vous et la pose ?",
    answer:
      "Plusieurs mois en général, délais d'autorisation et de fabrication sur mesure compris. Nous vous remettons un calendrier précis dès le devis, et nous restons votre seul interlocuteur à chaque étape.",
  },
  {
    question: "Le devis est-il gratuit et sans engagement ?",
    answer:
      "Oui. L'étude à domicile et le devis détaillé sont gratuits et sans engagement : vous décidez ensuite, en toute sérénité.",
  },
  {
    question: "Quelles garanties sur les travaux ?",
    answer:
      "Les travaux sont couverts par la garantie décennale. Nous vous remettons l'attestation d'assurance avec le devis.",
  },
];
