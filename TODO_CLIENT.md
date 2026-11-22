# À fournir ou confirmer par le client

Le build de production (`SITE_ENV=production`) échoue tant qu'une valeur `todo("…")` reste dans
`src/config/site.config.ts`. Aujourd'hui, ce sont :

- [ ] Raison sociale (`brand.legalName`)
- [ ] Adresse du siège : rue et code postal (`contact.address`)
- [ ] Forme juridique, SIRET, directeur de la publication (`legal`)

À confirmer (valeurs d'exemple dans la maquette) :

- [ ] Téléphone et e-mail de contact (`contact`)
- [ ] Délai de rappel promis : « sous 24 h ouvrées » (`promise.callbackDelay`)
- [ ] Garantie décennale : assureur et attestation (`certifications.decennale`, `legal.insurer`)
- [ ] Zone d'intervention et communes prioritaires (`area`)
- [ ] Les trois savoir-faire et leurs textes (`services`)
- [ ] Les deux ateliers partenaires : noms, régions, textes (`suppliers.partners`)

À livrer :

- [ ] Photos de réalisations réelles pour le carrousel (`src/lib/v2/realisations.ts`) : les 10 photos
      actuelles sont des photos d'ambiance (`demo: true`)
- [ ] Photo du hero en plus haute définition (2560 px de large) si possible
- [ ] Image de la carte de France en relief, si elle remplace la version vectorielle (`suppliers.mapImage`)
- [ ] Logo en vrai vectoriel (SVG)
- [ ] Avis clients réels, avec leur accord (`src/lib/v2/avis.ts`)

À brancher avant le lancement :

- [ ] Projet Supabase dédié, migration `supabase/migrations/`
- [ ] Domaine d'envoi Resend vérifié
- [ ] Clés Cloudflare Turnstile pour le domaine final
- [ ] Plans Vercel Pro et Supabase Pro (usage commercial, pas de mise en pause)
- [ ] Nom de domaine, puis `NEXT_PUBLIC_SITE_URL` et `SITE_ENV=production`
