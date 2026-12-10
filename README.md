# Sud Véranda — landing page (maquette)

Site vitrine de génération de leads pour une entreprise de vérandas et d'extensions de maison en
Provence. Conçu comme **template réutilisable** : toute l'identité (marque, couleurs, coordonnées,
zone, savoir-faire, ateliers) vit dans un seul fichier, `src/config/site.config.ts`, validé par un
schéma Zod.

**Stack** : Next.js 16 (App Router, Server Actions), React 19, TypeScript strict, Tailwind CSS v4,
Zod 4, Supabase, Resend, Cloudflare Turnstile, n8n (facultatif), Vitest, ESLint, Prettier. Hébergé
sur Vercel. Animations en CSS natif uniquement (timelines de vue et de défilement, keyframes).

## Démarrer

```bash
npm install
cp .env.example .env.local   # facultatif en maquette : le formulaire passe en mode démo
npm run dev
```

- `npm run check` : lint, typecheck, tests, build.
- `npm run audit:seo` : audit du HTML prérendu (après un build).
- `npm run assets:logo` : régénère les calques du logo, les icônes et l'image de partage depuis
  `design-v2/logo-source/` (arrêter `npm run dev` avant, sous Windows).
- `npm run assets:profondeur` : fabrique les deux voiles de flou du hero (feuillage et lavande) à partir de la photo
  du hero. À relancer si la photo change, en changeant aussi les noms de fichier (cache d'une semaine).
- `npm run assets:photos` : fabrique les versions web (AVIF et WebP, plusieurs largeurs) de toutes les
  photos de `design-v2/photos-source/` vers `public/img/photos/`. Les originaux ne sont pas versionnés.

## Typographie et direction artistique

- **Inter** pour le texte (comme vie-veranda.com) et **Newsreader** pour les titres, une serif
  gratuite proche de la « Tiempos Headline » de ce site (police payante, non reprise). Pas d'italique.
- Luxe, aéré, léger : filets fins, très peu d'ombres, sections ivoire et pierre en alternance, aucun
  grand bloc sombre en fin de page (appel final et pied de page sont clairs).
- Tricolore : « Fabrication française » dans le fil des engagements (le visuel du client, repris tel quel :
  `design-v2/photos-source/engagements-fil.png`), petit drapeau sur les cartes des ateliers, et fine ligne
  bleu-blanc-rouge (un tiers de la largeur, centrée) au pied de chaque photo du carrousel.
- Finitions : photo en arche qui glisse doucement au défilement (parallaxe), médaillons aux trois arcs du
  soleil entre les sections, photos du carrousel agrandies en plein écran (`<dialog>` natif, flèches du clavier).

## Le hero : une photo, des arbres qui bougent

La photo (`design-v2/photos-source/hero.png`, 1672 x 941) est servie en AVIF/WebP. Sept zones
(feuillage de l'olivier, rosier, deux cyprès, olivier de droite, olivier en pot, lavande) sont
découpées par un masque doux et légèrement inclinées depuis leur pied, en CSS pur : le tronc et le
reste de la photo restent fixes. Les zones sont décrites dans `src/components/v2/hero-photo.tsx`
(coordonnées en % de la photo). Pour une autre photo, générer la grille de repérage
(`node design-v2/grille-reperage.mjs`) et recalculer ces zones.

**Profondeur** : quand on quitte le hero, la photo recule légèrement (elle glisse de 5 % vers le bas,
timeline de défilement CSS) pendant que le texte garde la vitesse de la page. Deux voiles de profondeur de champ, tirés de la photo elle-même (la photo floutée sur place près du
feuillage de l'olivier en haut à gauche et de la lavande en bas à droite, jamais sur la véranda, que protège
un polygone), donnent un flou discret. Ils font la taille de la photo et sont DANS son cadre : ils la suivent
exactement au défilement et se balancent comme les zones nettes voisines. Coupé avec « réduire les animations ».
Pour un écran 4K, fournir une photo plus grande que 1672 px : l'actuelle est légèrement
agrandie au-delà de 1700 px de large.

## Ce qui est une maquette, et comment le remplacer

| Élément                 | Aujourd'hui                                        | Pour le site client                                                            |
| ----------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------ |
| Photo du hero           | Photo d'ambiance fournie                           | Remplacer `design-v2/photos-source/hero.png`, relancer `npm run assets:photos` |
| « Pièce par pièce » (carrousel) | 10 photos d'ambiance (`demo: true`), filtrables par pièce | Ajouter les vraies photos de chantier dans `src/lib/v2/realisations.ts`   |
| Avis                    | Note et avis de la fiche Google, relevés le 07/12/2026 | Actualiser `src/lib/v2/avis.ts` et `avis-google.json` à la main            |
| Carte des ateliers      | Carte en relief fournie (`carte-france.png`), fond retiré | Remplacer le fichier source, relancer `npm run assets:photos`         |
| Coordonnées             | Téléphone et adresse de la fiche Google ; vrai e-mail          | Confirmer le téléphone et l'adresse                                         |
| Logo                    | Détouré depuis les PNG du client, arcs rotatifs    | Remplacer par du vrai vectoriel (SVG) dès qu'il existe                         |
| Formulaire `/devis`     | **Mode démo** : validé puis journalisé             | Renseigner les variables d'environnement (voir ci-dessous)                     |

`demo: true` dans `site.config.ts` affiche les contenus d'exemple. Passé à `false`, ils sont masqués
sur le site réellement publié (jamais de photos d'ambiance présentées comme des chantiers).

## Pipeline de leads (`/devis`)

1. Formulaire en 4 étapes, validé dans le navigateur avec les **mêmes schémas Zod** que le serveur.
2. Action serveur : validation, champ piège (honeypot), Cloudflare Turnstile, anti-doublon
   (même e-mail et même projet en 10 minutes).
3. Enregistrement dans Supabase (`supabase/migrations/`, RLS fermée, clé `service_role` côté serveur
   uniquement), **avant** tout envoi : un échec d'e-mail ou de n8n ne fait jamais perdre un lead.
4. Après la réponse au visiteur : e-mail de confirmation au prospect, notification à l'équipe
   (Resend, logo joint en ligne), webhook n8n signé HMAC (`docs/N8N_WEBHOOK.md`).

Au plus 5 demandes par adresse IP et par heure (seule une empreinte de l'IP est gardée, un jour).

Chaque matin, Vercel Cron appelle `/api/cron/maintenance` (`vercel.json`, protégé par
`CRON_SECRET`) : renvoi des notifications en échec, puis suppression des demandes restées sans
changement depuis 3 ans.

Sans les variables Supabase, Turnstile et Resend, et hors `SITE_ENV=production`, le formulaire
fonctionne en **mode démo** (la demande est validée puis seulement journalisée). En production, une
variable manquante est une erreur explicite, jamais un lead perdu en silence.

## Variables d'environnement

`NEXT_PUBLIC_SITE_URL`, `SITE_ENV`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`,
`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `LEADS_NOTIFICATION_EMAIL`, `N8N_WEBHOOK_URL`,
`N8N_WEBHOOK_SECRET` (ces deux-là sont facultatives), `CRON_SECRET`. Voir `.env.example`.

## Garde-fous

- `SITE_ENV=production` autorise l'indexation et **fait échouer le build** s'il reste une valeur
  `todo("…")` dans `site.config.ts` (liste dans `TODO_CLIENT.md`).
- Hors production : `noindex` partout et `robots.txt` interdit tout (maquette, aperçus, dev).
- `env.isPublicDeployment` (`SITE_ENV=production` ou `VERCEL_ENV=production`) masque les contenus
  fictifs dès que `demo` vaut `false`.
- En-têtes de sécurité dans `next.config.ts` (CSP, HSTS, nosniff, X-Frame-Options, Referrer-Policy,
  Permissions-Policy). Tout nouveau service externe doit être autorisé dans la CSP.
- Aucun cookie publicitaire ni outil de mesure : seulement `sessionStorage` (provenance de la
  visite, brouillon du devis).

## Pièges connus

- **Next 16** : `data-scroll-behavior="smooth"` sur `<html>` est obligatoire avec `scroll-padding-top`
  (sinon la nouvelle page glisse vers le bas).
- **Turnstile** : la vraie clé ne marche que sur les domaines enregistrés chez Cloudflare. Pour le
  local et les aperçus Vercel, utiliser les clés d'essai officielles (voir `.env.example`).
- **Supabase** : le plan gratuit met le projet en pause après environ une semaine d'inactivité.
  Prévoir le plan Pro avant le lancement.
- **Vercel** : le plan Hobby interdit l'usage commercial ; il faut le plan Pro pour un site client.
- **Images** : si une image est remplacée sous le même nom, changer le nom du fichier (le cache du
  navigateur garde l'ancienne).
- **Logo** : les fichiers fournis sont des PNG, pas du vectoriel. Demander du vrai vectoriel.
