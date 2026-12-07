# À fournir ou confirmer par le client

Le build de production (`SITE_ENV=production`) échoue tant qu'une valeur `todo("…")` reste dans
`src/config/site.config.ts`. Aujourd'hui, ce sont :

- [ ] Raison sociale (`brand.legalName`)
- [ ] Forme juridique, SIRET, directeur de la publication (`legal`)

À confirmer (valeurs d'exemple dans la maquette) :

- [ ] E-mail de contact (`contact.email`, valeur d'exemple) ; confirmer le téléphone et l'adresse repris de la fiche Google
- [x] Délai de rappel promis : « sous 48 h ouvrées » (`promise.callbackDelay`), confirmé
- [ ] Garantie décennale : assureur et attestation (`certifications.decennale`, `legal.insurer`)
- [ ] Zone d'intervention : Bouches-du-Rhône, Var, Vaucluse et les 18 villes des cartes (`area`,
      `src/lib/v2/departements.ts`) ; une page par ville à créer, puis lui donner un `href`
- [ ] Les trois savoir-faire (extensions bois, pièces de vie et demi-saison en alu, pergolas et
      carports) : textes des cartes à valider (`services`) et contenu des trois pages, aujourd'hui
      provisoires et non indexées (`src/components/v2/service-page.tsx`)
- [ ] Les deux ateliers partenaires : noms, régions, textes (`suppliers.partners`)

À livrer :

- [ ] Photos de réalisations réelles pour le carrousel (`src/lib/v2/realisations.ts`) : les 10 photos
      actuelles sont des photos d'ambiance (`demo: true`)
- [ ] Photo du hero en plus haute définition (2560 px de large) si possible
- [ ] Image de la carte de France en relief, si elle remplace la version vectorielle (`suppliers.mapImage`)
- [x] Logo en vrai vectoriel (SVG) : `public/img/logo/sud-veranda/`
- [x] Vraie note et avis de la fiche Google (`src/lib/v2/avis.ts`, `avis-google.json`)
- [ ] Avis : confirmer que Sud Véranda a bien repris les chantiers de Vie & Véranda, citée dans une
      vingtaine d'avis, et que leur reprise sur le site est acceptée

À brancher avant le lancement :

- [ ] Projet Supabase dédié, migration `supabase/migrations/`
- [ ] Domaine d'envoi Resend vérifié
- [ ] Clés Cloudflare Turnstile pour le domaine final
- [ ] Plans Vercel Pro et Supabase Pro (usage commercial, pas de mise en pause)
- [ ] Nom de domaine, puis `NEXT_PUBLIC_SITE_URL` et `SITE_ENV=production`
