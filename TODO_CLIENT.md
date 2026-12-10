# À fournir ou confirmer par le client

Le build de production (`SITE_ENV=production`) échoue tant qu'une valeur `todo("…")` reste dans
`src/config/site.config.ts`. Il n'en reste aucune.

- [x] Raison sociale, forme juridique, capital, SIRET, RCS, TVA, siège social (registre des
      entreprises)
- [ ] Confirmer le directeur de la publication : Olivier Lesecq (dirigeant au registre)
- [ ] Médiateur de la consommation (`legal.mediator`) : obligatoire pour une clientèle de
      particuliers

À confirmer (valeurs d'exemple dans la maquette) :

- [x] E-mail de contact (`contact.email`) : contact@sud-veranda.com
- [ ] Confirmer le téléphone et l'adresse repris de la fiche Google
- [x] Délai de rappel promis : « sous 48 h ouvrées » (`promise.callbackDelay`), confirmé
- [ ] Garantie décennale : assureur et attestation (`certifications.decennale`, `legal.insurer`)
- [ ] Zone d'intervention : Bouches-du-Rhône, Var, Vaucluse et les 18 villes des cartes (`area`,
      `src/lib/v2/departements.ts`) ; une page par ville à créer, puis lui donner un `href`
- [ ] Les trois savoir-faire (extensions bois, pièces de vie et demi-saison en alu, pergolas et
      carports) : textes des cartes (`services`) et des trois pages (`src/lib/v2/savoir-faire.ts`,
      `src/lib/v2/scenes.ts`, `carport-scene.tsx`) à valider, dont les options citées
      (éclairage, stores, motorisation des pergolas) et la garantie sur les pergolas et carports. Les
      pages restent non indexées tant que ce n'est pas fait : retirer ensuite `noindex` dans
      `service-page.tsx` et les ajouter à `sitemap.ts`
- [ ] Les deux ateliers partenaires : régions et textes (`suppliers.partners`). Les noms des fabricants
      ont été retirés du site à la demande, carte comprise

À livrer :

- [ ] Photos de vrais chantiers d'extensions bois et de carports : les mises en scène des trois pages
      sont des images d'illustration générées (`design-v2/images-a-generer.md`)
- [ ] Photos de réalisations réelles pour le carrousel (`src/lib/v2/realisations.ts`) : les 10 photos
      actuelles sont des photos d'ambiance (`demo: true`)
- [ ] Photo du hero en plus haute définition (2560 px de large) si possible
- [ ] Image de la carte de France en relief, si elle remplace la version vectorielle (`suppliers.mapImage`)
- [x] Logo en vrai vectoriel (SVG) : `public/img/logo/sud-veranda/`
- [x] Vraie note et avis de la fiche Google (`src/lib/v2/avis.ts`, `avis-google.json`)
- [x] Avis citant Vie & Véranda retirés du site (22)
- [ ] Avis : confirmer que ceux qui restent concernent bien des chantiers repris par Sud Véranda

À brancher avant le lancement :

- [ ] Projet Supabase dédié, migration `supabase/migrations/`
- [ ] Domaine d'envoi Resend vérifié
- [ ] Clés Cloudflare Turnstile pour le domaine final
- [ ] Plans Vercel Pro et Supabase Pro (usage commercial, pas de mise en pause)
- [ ] Nom de domaine, puis `NEXT_PUBLIC_SITE_URL` et `SITE_ENV=production`
