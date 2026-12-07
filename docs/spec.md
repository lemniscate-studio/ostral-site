# Ostral — spécification technique du site Astro

Dec 7, 2026 · @Chérif

## 0. Résumé

Le site d'Ostral est une page de lancement unique, entièrement statique (Astro 7, sans CMS ni serveur), servie par Bunny sur `ostral.lemniscate.studio` et non indexée, parce qu'Ostral est une entreprise fictive. Tier **S** de la méthode du studio : une page, quatre pages annexes, zéro donnée de visiteur collectée.

- **Ce qu'on construit** : la page de lancement du module Traçabilité et rappel (11 sections), sa démo jouable, son formulaire de démo qui trie sans rien envoyer, la modale du projet d'étude, les pages légales et la variante salon.
- **Pour qui** : la responsable qualité d'une usine agroalimentaire de 10 à 250 salariés ; en réalité, les prospects de Lemniscate qui verront l'étude de cas.
- **Décisions clés** : contenu typé dans le dépôt (pas de Payload, ADR-002) ; CSS en CUBE CSS sur les tokens Utopia déjà générés ; interactivité en TypeScript natif, aucun îlot React (ADR-004) ; thème clair par défaut, sombre selon la préférence système (ADR-005) ; `noindex` partout (ADR-006).
- **Cibles** : Lighthouse 100 dans les 4 catégories sur mobile, LCP labo ≤ 1,2 s, JS ≤ 15 Ko compressés, polices ≤ 60 Ko, WCAG 2.2 AA.
- **Livrables joints** : le paquet d'assets `ostral-assets.zip` (logos, favicon, icônes, polices, image de partage, tokens), à copier tel quel dans le dépôt (§9).
- **Mise en ligne visée** : avant le salon de mars 2027, avec l'étude de cas Lemniscate qui pointe dessus.

## 1. Périmètre, sources et hypothèses

La spec traduit en code quatre documents déjà validés ; en cas de désaccord, l'ordre de priorité est celui du tableau.

| Priorité | Source | Ce qu'elle fixe |
| --- | --- | --- |
| 1 | Copie de la page de lancement (doc « Ostral — copie de la page de lancement ») | tous les textes, leurs limites de caractères, les états du formulaire, la modale, le référencement, les événements à mesurer |
| 2 | Design system « Ostral » (artefact) | couleurs, typographie, logo, mouvement, voix |
| 3 | Maquettes Paper, fichier « Ostral » (pages Ordinateur et Téléphone) et canevas « Ostral — landing page » | mise en page, composants, thème sombre, version téléphone, interactions |
| 4 | Spécification de la démo jouable (doc) | scénario et états de la démo |

### Dans le périmètre

- Routes `/`, `/salon/`, `/projet-etude/`, `/mentions-legales/`, `/confidentialite/`, `/accessibilite/`, `404`.
- Démo jouable intégrée, formulaire de démo avec tri hors cible, modale du projet d'étude, FAQ, thème sombre.
- Mesure d'audience sans cookie (Umami), image de partage, favicon et manifeste.

### Hors périmètre

CMS, comptes, envoi réel de formulaire, prise de rendez-vous, version anglaise, blog, données structurées d'organisation (ADR-006).

### Hypothèses

| Hypothèse | Impact si fausse | Qui confirme |
| --- | --- | --- |
| Le site reste un projet d'étude : aucune donnée n'est envoyée ni stockée | il faudrait un endpoint, une politique de rétention et un registre de traitement | studio |
| Hébergement identique au site Lemniscate (Bunny Storage + Pull Zone, GitHub Actions) | changement d'adaptateur et d'en-têtes | studio |
| Les textes juridiques sont ceux de Lemniscate, éditeur réel du site | pages légales à rédiger à part | studio |
| La variante salon devient la route `/salon/` au lieu de `?ref=salon` (§2, ADR-007) | il faudrait du JS pour lire le paramètre | studio |
| Les 12 logos clients restent des mots-symboles en texte HTML, pas des fichiers | à remplacer par des SVG si un graphiste les dessine | studio |

### Questions ouvertes

- [ ] La photo d'atelier générée par IA (section témoignage) : à produire, au format 4:5, 1 600 × 2 000 px ; bloque la phase P3 pour cette section seulement.
- [ ] Le fichier officiel `ostral-favicon-16.svg` (anneau à 4 segments) cité par le design system n'est pas dans les fichiers de marque : le paquet contient une proposition à valider.
- [ ] URL définitive de l'étude de cas sur lemniscate.studio (la modale pointe vers `/travaux/ostral/`).

## 2. Architecture et décisions (ADR)

Tier S. Site entièrement statique : Astro 7 en `output: 'static'`, aucun adaptateur serveur, aucun CMS. Le build produit `dist/`, que GitHub Actions pousse vers Bunny Storage, servi par une Pull Zone. Les visiteurs ne touchent jamais de serveur applicatif.

### Matrice des routes et du rendu

| Route | Rendu | Cache CDN | Fraîcheur | Indexation |
| --- | --- | --- | --- | --- |
| `/` | prérendu | HTML `max-age=0, s-maxage=86400`, purge au déploiement | purge Bunny complète en fin de pipeline | index, follow |
| `/salon/` | prérendu (même page, titre et bouton de la variante salon) | idem | idem | `noindex`, canonique vers `/` |
| `/projet-etude/` | prérendu (contenu de la modale, version sans JS) | idem | idem | index, follow |
| `/mentions-legales/`, `/confidentialite/`, `/accessibilite/` | prérendu | idem | idem | index, follow |
| `404` | prérendu (`404.html`, page d'erreur de la Pull Zone) | `max-age=300` | idem | `noindex` |
| `/_astro/*`, `/fonts/*` | fichiers empreintés | `max-age=31536000, immutable` | nom de fichier changé à chaque build | sans objet |
| `/og/*`, icônes, manifeste | fichiers statiques | `max-age=86400` | purge au déploiement | sans objet |

### ADR

**ADR-001 — Site statique sans adaptateur.** Contexte : une page de vente, aucun contenu édité par un tiers, aucune donnée envoyée. Décision : `output: 'static'`, tout prérendu. Conséquences : zéro serveur à maintenir, coût nul hors CDN, pas de route à la demande. Rejeté : rendu hybride avec adaptateur (aucune route ne le justifie).

**ADR-002 — Pas de CMS.** Contexte : les textes sont figés dans la copie validée et le site est un projet d'étude. Décision : contenus en collections de contenu Astro (`src/content/`, YAML et Markdown, schémas Zod). Conséquences : modifier un texte = un commit ; les limites de caractères de la copie sont vérifiées par le schéma. Rejeté : Payload (coût d'exploitation sans éditeur à servir).

**ADR-003 — JavaScript par îlots en Web Components, pas de React.** Contexte : trois interactions (démo jouable, formulaire, modale) et des animations. Décision : éléments personnalisés en TypeScript (`<ostral-demo>`, `<ostral-form>`, `<ostral-switch-theme>`), chargés par `<script>` Astro groupé par composant. La modale et la FAQ reposent sur `<dialog>` et `<details>` natifs. Conséquences : budget JS total ≤ 20 ko compressés. Rejeté : îlot React pour la démo (≈ 45 ko de runtime pour une machine à six états).

**ADR-004 — Formulaire simulé côté client.** Contexte : projet d'étude, rien ne doit partir. Décision : `<form>` sans `action` réseau ; le composant valide, trie (dans la cible, grand compte, hors cible) et affiche l'état correspondant de la copie. Sans JS, le formulaire affiche un message expliquant qu'il s'agit d'une démonstration et renvoie vers `/projet-etude/`. Conséquences : aucun traitement de données personnelles, pas de bandeau de consentement. Rejeté : Astro Actions vers un endpoint factice (exigerait un adaptateur).

**ADR-005 — Thème sombre suivant le système, interrupteur optionnel.** Décision : `prefers-color-scheme` par défaut ; l'interrupteur pose `data-theme` sur `<html>` et mémorise le choix dans `localStorage` (lecture dans un script en ligne bloquant de 300 octets dans `<head>` pour éviter le flash). Conséquences : le script en ligne reçoit un hash CSP.

**ADR-006 — Données structurées limitées.** Décision : `WebPage` et `FAQPage` uniquement ; pas de `Organization` ni de `SoftwareApplication` avec prix ou avis, la marque étant fictive. Conséquences : aucun signal trompeur pour les moteurs.

**ADR-007 — Variante salon en route statique.** Contexte : la copie prévoit `?ref=salon`. Décision : une route `/salon/` prérendue avec le même composant de page et une prop `variante="salon"` ; `?ref=salon` est redirigé en 301 vers `/salon/` par une règle Edge de la Pull Zone. Conséquences : aucun JS pour lire l'URL, la variante est mesurable comme une page. Rejeté : lecture du paramètre côté client (contenu changeant après affichage, CLS).

**ADR-008 — Politique des robots d'IA.** Conforme à l'ADR-012 du site Lemniscate : robots de recherche et d'indexation autorisés, robots d'entraînement refusés dans `robots.txt`. Aucun `llms.txt` (projet d'étude).

## 3. Structure du dépôt

Un seul paquet, pas de monorepo (ADR-001, ADR-002). Gestionnaire : pnpm, Node 22 LTS épinglé dans `.nvmrc` et `engines`.

```
ostral-site/
├── .github/
│   ├── workflows/ci.yml          # lint, typecheck, build, tests, Lighthouse CI
│   ├── workflows/deploy.yml      # build → Bunny Storage → purge Pull Zone
│   └── pull_request_template.md  # auto-relecture (checklist §10)
├── docs/
│   ├── adr/                      # ADR-001 à ADR-008
│   └── utopia.md                 # config et lien du calculateur
├── public/
│   ├── fonts/                    # 4 woff2 + OFL.txt
│   ├── og/ostral-partage.png
│   ├── favicon.svg  favicon.ico  apple-touch-icon.png
│   ├── icon-192.png  icon-512.png  site.webmanifest
│   └── robots.txt
├── src/
│   ├── assets/
│   │   ├── brand/                # 8 SVG de marque (logos, symboles, icône d'app)
│   │   ├── icons/                # pictogrammes en currentColor
│   │   └── images/               # photo d'atelier (à fournir)
│   ├── components/
│   │   ├── blocks/               # une section de page = un composant
│   │   ├── ui/                   # Bouton, Pastille, Logo, Symbole, Icone
│   │   └── islands/              # demo/, form/, theme-switch/ (Web Components)
│   ├── content/
│   │   ├── page/accueil.yaml     # textes de la page, sections 1 à 11
│   │   ├── faq/*.md              # 8 questions
│   │   ├── legal/*.md            # mentions, confidentialité, accessibilité
│   │   └── config.ts             # schémas Zod + limites de caractères
│   ├── layouts/Base.astro        # <head>, thème, CSP, skip link
│   ├── lib/                      # analytics.ts, motion.ts, demo-machine.ts
│   ├── pages/
│   │   ├── index.astro  salon.astro  projet-etude.astro
│   │   ├── mentions-legales.astro  confidentialite.astro  accessibilite.astro
│   │   └── 404.astro
│   └── styles/                   # voir §4
├── tests/
│   ├── e2e/                      # Playwright
│   ├── a11y/                     # axe via Playwright
│   └── unit/                     # Vitest : demo-machine, tri du formulaire
├── astro.config.ts
├── lighthouserc.json
└── package.json
```

### Conventions

- Noms de fichiers et identifiants en anglais, textes visibles en français dans `src/content/` uniquement : aucun texte en dur dans un composant.
- Un composant de section reçoit ses textes en props depuis `accueil.yaml` ; il porte la classe de bloc CUBE du même nom (`.hero`, `.preuve`, `.probleme`…).
- Commits conventionnels, une PR par tâche de la feuille de route, branche `main` protégée, déploiement de production via l'environnement GitHub `production` approuvé manuellement.
- Dépendances d'exécution : aucune. Dépendances de dev : `astro`, `typescript`, `@playwright/test`, `@axe-core/playwright`, `vitest`, `@lhci/cli`, `stylelint`, `prettier`.

## 4. CSS : CUBE, Utopia et thèmes

### Couches et fichiers

`src/styles/main.css` déclare l'ordre une fois, puis importe un fichier par couche :

```css
@layer reset, tokens, global, compositions, utilities, blocks, exceptions;
```

| Couche | Fichier | Contenu |
| --- | --- | --- |
| reset | `reset.css` | reset moderne minimal (box-sizing, marges, médias en bloc) |
| tokens | `tokens.css` (livré) | échelles Utopia, couleurs, rayons, polices ; thèmes clair et sombre |
| global | `global.css` | `@font-face`, styles d'éléments (corps, titres, liens, focus, `::selection`) |
| compositions | `compositions.css` | `.wrapper`, `.flow`, `.cluster`, `.repel`, `.switcher`, `.grid`, `.sidebar`, `.region` |
| utilities | `utilities.css` | `.visually-hidden`, `.text-step-*`, `.color-*` générés depuis les tokens |
| blocks | `blocks/*.css` | un fichier par composant de section ou d'interface |
| exceptions | dans les blocs | uniquement via attributs d'état : `[data-state]`, `[aria-current]`, `[aria-expanded]`, `[data-variante="salon"]` |

Les styles des composants Astro restent dans des fichiers de bloc importés, pas dans des `<style>` à portée, pour que la couche soit garantie.

### Utopia

Configuration retenue, identique au fichier Paper : de 360 px (16 px, ratio 1,25) à 1 280 px (16 px, ratio 1,414), pas 0 à 4, aucun pas négatif (ils passeraient sous le plancher de 14 px du design system). Espaces 3xs à 3xl, paires adjacentes plus `s-l` et `l-2xl`. Gouttière de grille = `--space-s-l`, conteneur 75rem.

Calculateur : https://utopia.fyi/type/calculator?c=360,16,1.25,1280,16,1.414,4,0,&s=0.75|0.5|0.25,1.5|2|3|4|6,s-l|l-2xl&g=s,l,xl,12

| Rôle | Token | À 360 px | À 1 280 px |
| --- | --- | --- | --- |
| Titre du hero | `--step-4` | 39 px | 64 px |
| Titre de section | `--step-3` | 31,2 px | 45,2 px |
| Sous-titre, chiffre clé | `--step-2` | 25 px | 32 px |
| Titre de carte | `--step-1` | 20 px | 22,6 px |
| Texte courant | `--step-0` | 16 px | 16 px |
| Chapô | `--text-chapo` (fixe) | 19 px | 19 px |
| Mentions, légendes | `--text-petit` (fixe, plancher) | 14 px | 14 px |
| Étiquettes en capitales | `--text-etiquette` (fixe, approche 0,06em) | 13 px | 13 px |

Règle : aucun `px` ni `rem` littéral dans un bloc pour les tailles de texte et les espacements ; Stylelint refuse toute valeur hors tokens sur `font-size`, `gap`, `padding`, `margin` (règle `declaration-property-value-allowed-list`).

### Couleurs et thèmes

Palette : encre `#0f1a2a`, papier `#f5f4ef`, vert `#1dbb28`, inox `#c9ced4`, accent-texte `#0f7a19`. Les blocs n'utilisent que les tokens sémantiques (`--color-fond`, `--color-surface`, `--color-texte`, `--color-texte-doux`, `--color-accent-texte`, `--color-bordure`, `--color-panneau`…), jamais la palette.

Règles du design system, vérifiées en revue et par les tests de contraste (§8) :

- le vert signifie « conforme, en ordre » ; il n'est jamais utilisé pour du texte sur fond clair (contraste 2,33:1 sur papier) : on prend `--color-accent-texte` (4,99:1 sur papier) ;
- l'inox est décoratif (filets, quadrillage, 1,44:1 sur papier), jamais porteur d'information ;
- en sombre, les panneaux de démo restent sur `--color-panneau` et le vert peut porter du texte (6,82:1 sur encre).

Ordre de résolution dans `tokens.css` : `:root, [data-theme="clair"]` → `@media (prefers-color-scheme: dark) { :root:not([data-theme="clair"]) }` → `[data-theme="sombre"]`. `color-scheme` suit le thème pour les contrôles natifs.

### Polices

Auto-hébergées dans `public/fonts/`, `font-display: swap`, sous-ensemble latin. Préchargement de deux fichiers seulement : Instrument Sans variable (titres du hero) et Poppins 400. Polices de repli ajustées (`size-adjust`, `ascent-override`) pour limiter le décalage au chargement :

| Famille | Fichier | Graisses | Taille |
| --- | --- | --- | --- |
| Instrument Sans | `instrument-sans-latin-wght-normal.woff2` | variable, 600 utilisé | 29,4 ko |
| Poppins | `poppins-latin-400-normal.woff2` | 400 | 7,7 ko |
| Poppins | `poppins-latin-500-normal.woff2` | 500 | 7,6 ko |
| Poppins | `poppins-latin-600-normal.woff2` | 600 | 7,8 ko |

## 5. Page : sections, composants, contenus

Les textes viennent tous de la copie validée ; le schéma Zod de `src/content/config.ts` reprend ses limites de caractères (`z.string().max(n)`) pour que le build échoue si un texte dépasse. Les maquettes de référence sont dans Paper (pages Ordinateur et Téléphone) et dans le canevas.

| # | Section | Composant (bloc) | Représentation HTML | Interaction | Notes d'intégration |
| --- | --- | --- | --- | --- | --- |
| — | En-tête | `SiteHeader` (`.site-header`) | `<header>` + `<nav aria-label="Principale">` | interrupteur de thème, ancres | collant ; sur téléphone, la nav se réduit au logo et au bouton « Démo » ; bandeau « Projet d'étude » en tête ouvrant la modale |
| 1 | Hero | `Hero` (`.hero`) | `<h1>`, chapô, deux boutons, capture de l'écran de rappel | animation d'entrée du panneau | élément LCP = le `<h1>` (texte), jamais une image ; la capture est un SVG en ligne (anneau + cartes), pas un PNG |
| 2 | Preuve | `Preuve` (`.preuve`) | liste de 12 mots-symboles + 3 chiffres clés | défilement horizontal lent | défilement en CSS pur, en pause au survol, au focus et en mouvement réduit ; liste dupliquée avec `aria-hidden` pour la boucle |
| 3 | Problème | `Probleme` (`.probleme`) | `<h2>`, comparaison « aujourd'hui / avec Ostral » | illustrations animées | hiérarchie retravaillée (fil de commentaires du canevas) : un constat, puis trois coûts chiffrés en grille `.switcher` |
| 4 | Comment ça marche + démo | `Fonctionnement` + îlot `<ostral-demo>` | `<h2>`, liste ordonnée des étapes, fenêtre de démo | démo jouable (§6) | sur téléphone, sélecteur segmenté collé au-dessus de la fenêtre, la fenêtre reste visible pendant le choix d'étape |
| 5 | Témoignage | `Temoignage` (`.temoignage`) | `<figure>` + `<blockquote>` + `<figcaption>` | aucune | photo d'atelier 4:5 via `<Picture>` Astro (AVIF, WebP), `loading="lazy"` ; témoin fictif signalé dans la modale |
| 6 | Décideurs | `Decideurs` (`.decideurs`) | trois cartes : qualité, direction, DSI | aucune | grille `.grid`, cartes en `<article>` avec `<h3>` |
| 7 | Déploiement, sécurité, intégrations | `Deploiement` (`.deploiement`) | frise des 4 semaines, liste sécurité, schéma ERP | ligne de progression, animation ERP | frise = `<ol>` ; la ligne de progression avance au défilement (animation CSS liée au défilement, repli statique) ; schéma ERP à deux couloirs, vertical sur téléphone |
| 8 | Tarifs | `Tarifs` (`.tarifs`) | carte unique 290 € HT / mois, liste incluse | aucune | prix en texte réel, `<data value="290">` ; mention HT lisible, pas en exposant |
| 9 | FAQ | `Faq` (`.faq`) | 8 `<details name="faq">` | ouverture native | `name` commun = accordéon exclusif natif ; contenu identique au JSON-LD `FAQPage` |
| 10 | Formulaire | îlot `<ostral-form>` (`.demande`) | `<form novalidate>` progressif | tri et états (§6) |  |
| 11 | Pied de page | `SiteFooter` (`.site-footer`) | `<footer>` : grand logotype, colonnes de liens, mentions | aucune | inspiré de la référence Ruul ; logotype en SVG en ligne avec `<title>` |
| 12 | Modale du projet d'étude | `ProjetEtude` dans `<dialog>` | `<dialog aria-labelledby>` | ouverture depuis 4 déclencheurs | version page complète sur `/projet-etude/` ; chaque déclencheur est un `<a href="/projet-etude/">` amélioré |
| — | Barre fixe téléphone | `BarreDemo` (`.barre-demo`) | lien « Demander une démo » | apparaît après le hero | collée en bas, masquée quand le formulaire est à l'écran (IntersectionObserver), espace réservé pour ne pas masquer le pied de page |

### Composants d'interface

| Composant | Rôle | Variantes |
| --- | --- | --- |
| `Bouton` | lien ou bouton selon `href` | `primaire` (encre sur papier, inversé en sombre), `secondaire` (contour), `sur-vert` |
| `Logo` | logotype SVG en ligne | `clair`, `sombre`, `mono` ; choisi par le thème via `currentColor` + token du segment vert |
| `Symbole` | anneau à 8 segments | `statique`, `anime` (segment vert qui s'allume, §7) |
| `Pastille` | statut « conforme », « à vérifier » | `ok`, `alerte` ; toujours icône + texte, jamais la couleur seule |
| `Icone` | importe un SVG de `src/assets/icons/` | taille en `em`, `aria-hidden` par défaut |

### Variante salon

`salon.astro` rend la même page avec `variante="salon"` : titre « Le rappel en 20 minutes, vu sur notre stand », bouton « Réserver la suite », `<meta name="robots" content="noindex">` et canonique vers `/`. Aucune autre différence.

## 6. Démo jouable, formulaire, modale

Trois îlots, tous en éléments personnalisés sans dépendance. Chacun a un rendu sans JavaScript complet et utile ; le JS ne fait qu'enrichir.

### 6.1 `<ostral-demo>`

Machine à états pure dans `src/lib/demo-machine.ts` (testée en Vitest), rendu par bascule d'attributs `data-stage` sur des panneaux déjà présents dans le HTML. Aucun texte n'est injecté par JS : tous les écrans sont prérendus et masqués par `hidden`.

| État | Fenêtre (libellé de barre) | Ce que voit le visiteur | Transition |
| --- | --- | --- | --- |
| `saisie` | Tablette du quai · Réception | réception Quai 2, 07:42 : lot F-112-0318, sel fin, Saline Morlenc, 250 kg ; bouton « Valider la réception » | « Étape suivante » ou bouton de lancement → `ouverture` |
| `ouverture` | Traçabilité · Retracer un lot | « Retracez un lot, comme en vrai » : le fournisseur signale le lot F-112-0318 | « Retracer le lot F-112-0318 » → `recherche` |
| `recherche` | idem | anneau de chargement (8 segments, 560 ms par tour) | automatique après 900 ms → `resultat` (immédiat en mouvement réduit) |
| `resultat` | idem | chaîne complète : 1 fournisseur, 4 lots de fabrication, 3 clients ; bilan matière 250 kg = 17,6 kg utilisés + 232,4 kg en stock, écart 0 kg | clic sur un lot → fiche ; « Préparer le dossier de rappel » → `dossier` |
| `dossier` | Traçabilité · Dossier de rappel | 3 clients à prévenir, 1 240 unités, tableau client × lots × unités, informations pour RappelConso | « Copier les informations » (devient « Copié ») ; « Terminer » → `fin` |
| `fin` | idem | « Le même rappel, sur vos produits ? » | « Demander une démo » → ancre du formulaire ; « Recommencer » → `saisie` |

Fiches de lot (données fictives, dans `src/content/page/demo.yaml`) :

| Lot | Produit | Unités | Clients |
| --- | --- | --- | --- |
| L-26-0412 | Rillettes de porc 220 g | 410 | 2 clients livrés |
| L-26-0415 | Pâté de campagne 180 g | 380 | 1 client livré |
| L-26-0419 | Rillettes de canard 220 g | 300 | 2 clients livrés |
| L-26-0421 | Terrine forestière 180 g | 150 | 1 client livré |

Navigation par étapes : sur ordinateur, liste de trois boutons à gauche (Saisir, Retracer, Rappeler) ; sur téléphone, sélecteur segmenté collé juste au-dessus de la fenêtre. Étape 1 = `saisie`, étape 2 = `ouverture` à `resultat`, étape 3 = `dossier` et `fin`. Le bouton actif porte `aria-current="step"`.

Accessibilité : la fenêtre est une `role="region"` étiquetée ; à chaque changement d'état, une zone `aria-live="polite"` annonce le libellé de l'écran, et le focus va au titre de l'écran (`tabindex="-1"`). La fiche de lot est un `<dialog>` non modal fermable par Échap. « Copier » utilise `navigator.clipboard` ; en cas d'échec, le texte est sélectionné et un message invite à copier au clavier.

Sans JS : les trois étapes s'affichent en séquence statique (captures SVG des écrans `saisie`, `resultat`, `dossier`) avec leurs légendes ; les boutons sont absents.

Mesure : `demo_ouverte` au premier passage hors de `saisie`, `dossier_atteint` à l'entrée dans `dossier` (une fois par visite).

### 6.2 `<ostral-form>`

Champs, dans l'ordre de la maquette :

| Champ | `name` | Type | Valeurs |
| --- | --- | --- | --- |
| Votre activité | `activite` | `<select>` requis | charcuterie, laiterie, biscuiterie, conserverie, autre, commerce, resto |
| Effectif du site | `effectif` | `<select>` requis | lt10, 10-49, 50-250, gt250 |
| Nombre de sites | `sites` | `<select>` requis | 1, 2-5, gt5 |
| Email professionnel | `email` | `<input type="email" autocomplete="email">` requis |  |

Tri (fonction pure `classer()` dans `src/lib/form.ts`, testée) :

| Condition | Résultat | Ce qui s'affiche (textes de la copie) |
| --- | --- | --- |
| `activite` ∈ {commerce, resto} ou `effectif` = lt10 | hors cible | message d'orientation, pas de créneau ; événement `hors_cible` |
| sinon, `sites` = gt5 ou `effectif` = gt250 | grand compte | mention d'un échange avec l'équipe grands comptes avant la démo |
| sinon | dans la cible | sélecteur de créneau simulé |

Le tri est évalué en direct à chaque changement (le message hors cible apparaît avant l'envoi, dans une zone `aria-live="polite"`). Les états de la copie sont tous prérendus et basculés par `data-state` sur le formulaire : `initial`, `dans-cible`, `grand-compte`, `hors-cible`, `rdv-pris`, `erreur`.

Validation : à la soumission puis à la sortie de chaque champ déjà touché. Champ oublié et email invalide : message sous le champ relié par `aria-describedby`, `aria-invalid="true"`, focus sur le premier champ en erreur, résumé des erreurs en tête si plus d'une. L'état `erreur` (simulé par l'adresse `erreur@exemple.fr`, pour la recette) garde les saisies.

Rien n'est envoyé : la soumission appelle `preventDefault()`, passe à `rdv-pris` après le choix d'un créneau et émet `formulaire_envoye` puis `creneau_reserve`. Sans JS, le `<form>` n'a pas de bouton d'envoi actif ; un paragraphe `<noscript>` explique qu'il s'agit d'une démonstration et renvoie vers `/projet-etude/`.

### 6.3 Modale du projet d'étude

`<dialog id="projet-etude">` ouvert par `showModal()` depuis quatre déclencheurs : bandeau d'en-tête, mention du témoignage, tarifs, pied de page. Chaque déclencheur est un lien vers `/projet-etude/` intercepté par JS (`data-modale="projet-etude"`) ; sans JS, il mène à la page.

- Focus initial sur le titre, retour au déclencheur à la fermeture, fermeture par Échap, bouton « Fermer » et clic hors du panneau.
- Défilement de la page bloqué par `html:has(dialog[open]) { overflow: hidden }`.
- Liens : `https://lemniscate.studio/travaux/ostral/` (étude de cas) et `https://lemniscate.studio/contact/`, avec paramètres UTM `utm_source=ostral&utm_medium=modale`.
- Mesure : `modale_ouverte` avec la propriété `declencheur` (`bandeau`, `temoignage`, `tarifs`, `pied`), `clic_etude_de_cas`, `clic_contact_lemniscate`.

## 7. Animations et mouvement réduit

Le mouvement explique, il ne décore pas : chaque animation montre un flux réel (un lot qui remonte, un segment qui passe au vert, une semaine qui s'écoule). Tout est en CSS (`@keyframes`, transitions, animations liées au défilement) ; le JS ne sert qu'à poser une classe `is-visible` via un seul IntersectionObserver partagé (`src/lib/motion.ts`, seuil 0,25, une fois par élément).

| Animation | Section | Technique | Durée, courbe | Mouvement réduit |
| --- | --- | --- | --- | --- |
| Entrée du panneau d'écran | Hero | `opacity` + `translate` au chargement | 600 ms, `cubic-bezier(.2,.7,.2,1)` | apparition directe |
| Segment vert qui s'allume | Symbole, hero, fin de démo | `fill` d'un `<path>` sur 8 | 400 ms, une fois | segment déjà vert |
| Anneau de chargement | Démo, état `recherche` | `steps(1)`, 560 ms par tour | 900 ms au total | anneau statique, passage immédiat à `resultat` |
| Défilement des logos | Preuve | `translate` en boucle | 40 s, linéaire | liste statique sur deux lignes |
| Illustrations du problème | Problème | tracés `stroke-dashoffset`, cartes qui se décalent | 1,2 s, à l'entrée dans l'écran | état final affiché |
| Ligne de progression des 4 semaines | Déploiement | `animation-timeline: view()` sur `scaleX` (`scaleY` sur téléphone) | liée au défilement | ligne pleine ; repli identique si `animation-timeline` non pris en charge (`@supports`) |
| Schéma ERP à deux couloirs | Intégrations | pastilles qui circulent sur `offset-path` | 3 s, en boucle, pause hors écran | pastilles fixes aux extrémités |
| Changement d'étape de la démo | Démo | `view-transition` dans le même document, fondu de 200 ms | 200 ms | sans transition |

Règles :

- tout est encapsulé dans `@media (prefers-reduced-motion: no-preference)` ; l'état par défaut est l'état final, lisible ;
- seules `transform`, `opacity` et les propriétés SVG de tracé sont animées (aucun impact sur la mise en page, CLS nul) ;
- les boucles de plus de 5 s (logos, ERP) ont un bouton pause visible (WCAG 2.2.2) et s'arrêtent hors écran ;
- aucune animation ne retarde l'élément LCP ni un contenu nécessaire à la compréhension.

## 8. Accessibilité, performance, référencement, mesure, RGPD

### 8.1 Accessibilité

Cible : WCAG 2.2 AA. Lecture du périmètre : site de démonstration d'un studio, ni service public ni service couvert par l'European Accessibility Act ; aucune obligation RGAA. La déclaration d'accessibilité (`/accessibilite/`) est publiée quand même, avec le résultat de l'auto-audit (à confirmer par un conseil si la marque devenait réelle).

Points propres à cette page :

- un seul `<h1>`, sections en `<h2>`, cartes en `<h3>` ; lien d'évitement vers `<main id="contenu">` ;
- contrastes : texte ≥ 4,5:1, composants et focus ≥ 3:1 dans les deux thèmes ; le vert n'est jamais seul porteur de sens (icône + texte) ;
- focus visible : contour de 2 px `--color-texte` décalé de 2 px, jamais masqué par l'en-tête collant (`scroll-padding-top`) ni par la barre fixe du téléphone ;
- cibles ≥ 24 × 24 px (2.5.8), 44 × 44 px pour les boutons de la démo et le sélecteur segmenté ;
- mots-symboles des logos : texte réel, liste annoncée « Ils utilisent Ostral » ;
- SVG décoratifs `aria-hidden="true"`, SVG informatifs `role="img"` + `<title>` ;
- zoom 400 % et espacement de texte (1.4.12) sans perte : aucune hauteur fixe sur les blocs de texte ;
- langue `lang="fr"`, termes anglais (`ERP`) sans balisage particulier.

### 8.2 Performance

Budgets bloquants en CI (Lighthouse CI, mobile, 3 passes, médiane), sur `/`, `/salon/`, `/projet-etude/` et `/mentions-legales/` :

| Métrique | Budget |
| --- | --- |
| Lighthouse | 100 dans les quatre catégories |
| LCP (labo) | ≤ 1,2 s |
| TBT | ≤ 50 ms |
| CLS | ≤ 0,01 |
| HTML de `/` | ≤ 45 ko compressés |
| CSS total | ≤ 18 ko compressés, un seul fichier, en ligne si ≤ 8 ko (`build.inlineStylesheets: 'auto'`) |
| JS total | ≤ 20 ko compressés, aucun script bloquant hors thème (300 o) |
| Polices | ≤ 55 ko, deux préchargements |
| Images | photo d'atelier ≤ 70 ko en AVIF à la largeur affichée |

Pas de mesure terrain des Core Web Vitals, comme sur le site Lemniscate : à ce trafic, les données ne seraient pas représentatives ; Lighthouse CI fait foi.

### 8.3 Référencement et partage

| Élément | Valeur |
| --- | --- |
| `<title>` | Traçabilité et rappel de lots agroalimentaire \| Ostral |
| `description` | texte de la copie (≤ 155 caractères, vérifié par le schéma) |
| Canonique | URL absolue, `site` défini dans `astro.config.ts` |
| `og:title` | Un rappel de lots en 20 minutes, pas en deux jours |
| `og:image` | `/og/ostral-partage.png`, 1 200 × 630, `og:image:alt` « Écran d'Ostral : un lot retracé de son fournisseur jusqu'à trois clients. » |
| `twitter:card` | `summary_large_image` |
| Données structurées | `WebPage` + `FAQPage` (ADR-006), générées depuis les mêmes contenus que le HTML |
| Plan du site | `@astrojs/sitemap`, sans `/salon/` ni `404` |
| `robots.txt` | ADR-008 ; lien vers le plan du site |

Tout le contenu indexable (FAQ comprise) est dans le HTML initial ; rien n'est chargé côté client.

### 8.4 Mesure d'audience

Umami sans cookie, instance du studio, script chargé en `defer` avec `data-domains` limité au domaine de production (aucune mesure en prévisualisation). Un module `src/lib/analytics.ts` expose `track(nom, props)` et ne fait rien si Umami est absent ou bloqué.

| Événement | Déclencheur | Propriétés |
| --- | --- | --- |
| `formulaire_envoye` | soumission valide | `resultat` : dans-cible, grand-compte |
| `creneau_reserve` | choix d'un créneau | aucune |
| `hors_cible` | première apparition du message hors cible | `raison` : activite, effectif |
| `demo_ouverte` | sortie de `saisie` | `source` : bouton, etape |
| `dossier_atteint` | entrée dans `dossier` | aucune |
| `modale_ouverte` | `showModal()` | `declencheur` |
| `clic_etude_de_cas`, `clic_contact_lemniscate` | clic sur les liens de la modale | aucune |

La variante salon se lit par la page vue `/salon/`. Aucune donnée saisie (email compris) n'est jamais transmise.

### 8.5 RGPD et sécurité

Aucune donnée personnelle collectée : formulaire simulé (ADR-004), mesure sans cookie ni identifiant persistant, `localStorage` limité au choix de thème (strictement nécessaire au service demandé). Pas de bandeau de consentement. `/confidentialite/` le dit en clair et nomme Umami.

En-têtes définis par une règle Edge de la Pull Zone, vérifiés par un test de fumée après déploiement :

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-<hash du script de thème>' https://<umami>; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://<umami>; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin
```

Le hash du script de thème est calculé au build (expérimental `security.csp` d'Astro si stable en v7, sinon script de post-build) **\[vérifier\]**. `style-src 'unsafe-inline'` est toléré pour les styles en ligne d'Astro ; à retirer si le build génère des hashes de styles.

## 9. Assets livrés et intégration

Le paquet `ostral-assets.zip` reprend l'arborescence du dépôt (§3) : on le décompresse à la racine. Son `README.md` liste chaque fichier et sa destination.

| Chemin dans le dépôt | Contenu | Usage |
| --- | --- | --- |
| `src/assets/brand/logo.svg`, `symbole.svg` | logotype et symbole en `currentColor`, segment vert en `var(--logo-segment, #1DBB28)` | composants `Logo` et `Symbole` (import SVG d'Astro), suivent le thème ; `--logo-segment: var(--color-papier)` pour la variante sur vert |
| `src/assets/brand/logo-*.svg`, `symbole-*.svg`, `icone-app.svg` | 8 fichiers de marque d'origine, couleurs figées | référence, exports, documents tiers ; pas dans la page |
| `src/assets/icons/*.svg` | 21 pictogrammes 24 × 24, trait 1,75, `currentColor` | composant `Icone` ; dont `pause`, `soleil`, `lune` ajoutés pour les boucles animées et l'interrupteur de thème |
| `src/styles/tokens.css` | échelles Utopia, palette, couleurs sémantiques claires et sombres, rayons, polices avec replis | couche `tokens` |
| `src/styles/fonts.css` | `@font-face` des 4 fichiers + 2 replis ajustés (`size-adjust` 105,42 % et 112,4 %) | importé en tête de `main.css` |
| `src/styles/main.css` | ordre des couches et imports | point d'entrée unique ; `reset`, `global` et `utilities` en commentaire, à créer en P2 |
| `src/styles/compositions.css` | `.wrapper` | les autres compositions sont à écrire en P2 |
| `public/fonts/` | Instrument Sans variable, Poppins 400, 500, 600 (latin, woff2, 53 ko au total) + `OFL.txt` | servis tels quels, cache immuable |
| `public/favicon.svg` | anneau à 4 segments, segment vert en bas à droite, encre ou papier selon `prefers-color-scheme` | **proposition à valider** en l'absence de `ostral-favicon-16.svg` |
| `public/favicon.ico` | 16, 32, 48 px | navigateurs anciens, lecteurs de flux |
| `public/apple-touch-icon.png` | 180 px, fond encre plein (iOS arrondit lui-même) | `<link rel="apple-touch-icon">` |
| `public/icon-192.png`, `icon-512.png`, `icon-512-maskable.png` | icône d'app arrondie, et version pleine pour le masque | `site.webmanifest` |
| `public/site.webmanifest` | nom, couleurs, icônes | `<link rel="manifest">` |
| `public/og/ostral-partage.png` | 1 200 × 630, 99 ko : titre de partage + écran de la chaîne du lot F-112-0318 (1 fournisseur, 4 lots, 3 clients) | `og:image`, `twitter:image` ; l'alt de la copie correspond à l'image |
| `public/robots.txt`, `public/.well-known/tdmrep.json` | ADR-008 ; `<domaine>` à remplacer | servis tels quels |
| `docs/utopia.md` | configuration et lien du calculateur | régénérer les échelles |
| `docs/og-source.html` | source HTML de l'image de partage | régénérer l'image (capture 1 200 × 630 dans Chrome, polices copiées à côté) |

### Balises de `Base.astro`

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#f5f4ef" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1a2a" media="(prefers-color-scheme: dark)">
<link rel="preload" href="/fonts/instrument-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/poppins-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
```

### Contrastes vérifiés sur les tokens livrés

Tous les couples texte et fond sémantiques dépassent 4,5:1 dans les deux thèmes (minimum : `--color-accent-texte` sur `--color-fond` en clair, 4,99:1). `--color-bordure` dépasse 3:1 partout (minimum 3,18:1 sur surface sombre). Le test de contraste de la CI (§10) recalcule ces valeurs à partir de `tokens.css`.

### Manquant

- **Photo d'atelier** (témoignage) : à produire. Format 4:5, 1 600 × 2 000 px, exportée en AVIF et WebP par `<Picture>`. Piste de prompt : « Photographie documentaire, atelier de conserverie artisanale française, responsable qualité d'une quarantaine d'années en charlotte et blouse blanche, tablette à la main près d'une ligne de bocaux, lumière naturelle froide venant d'une verrière, inox brossé, profondeur de champ courte, tons neutres, aucun texte ni logo visible ». La légende « générée par IA » de la copie reste obligatoire.
- **Favicon officiel** `ostral-favicon-16.svg` : remplace `public/favicon.svg` s'il existe.

## 10. Tests, checklist de mise en ligne, feuille de route

### 10.1 Couches de test

| Couche | Outil | Portée | Quand |
| --- | --- | --- | --- |
| Statique | `astro check`, `tsc`, Stylelint, Prettier | types, schémas de contenu (limites de caractères), valeurs hors tokens | chaque PR |
| Unitaire | Vitest | `demo-machine.ts` (toutes les transitions, minuterie, mouvement réduit), `classer()` (table complète des combinaisons), `analytics.ts` (absence d'Umami) | chaque PR |
| Contraste | script Node sur `tokens.css` | chaque couple texte/fond sémantique des deux thèmes ≥ 4,5:1, bordures ≥ 3:1 | chaque PR |
| De bout en bout | Playwright, Chromium + WebKit, 390 px et 1 280 px | démo complète au clavier, formulaire (3 résultats + 3 erreurs), modale depuis les 4 déclencheurs, FAQ, thème forcé, `/salon/`, JS désactivé | chaque PR |
| Accessibilité | axe via Playwright + protocole manuel | chaque page et chaque état de la démo et du formulaire, deux thèmes ; NVDA + Firefox et VoiceOver + Safari iOS en P6 | PR / P6 |
| Performance | Lighthouse CI | budgets du §8.2 | chaque PR |
| Après déploiement | script `curl` | en-têtes de sécurité, 301 de `?ref=salon`, 404, `Cache-Control` par type de fichier | chaque déploiement |

Budget de pipeline : ≤ 8 min par PR.

### 10.2 Checklist

| ID | Item | Vérification | Phase | Priorité | Responsable |
| --- | --- | --- | --- | --- | --- |
| INFRA-01 | Pull Zone Bunny, hébergement Storage, HTTPS forcé, `trailingSlash: 'always'` | `curl -I` sur http et sans barre finale → 301 | P0 | Blocker | studio |
| INFRA-02 | Déploiement par GitHub Actions avec environnement `production` approuvé, purge complète en fin de pipeline | exécution réelle, page modifiée visible en < 1 min | P0 | Blocker | studio |
| INFRA-03 | Règle Edge `?ref=salon` → 301 `/salon/` | test après déploiement | P5 | Must | CI |
| FE-01 | Aucun texte visible en dur dans un composant | revue + recherche de chaînes françaises hors `src/content/` | P3 | Must | studio |
| FE-02 | Aucune valeur littérale de taille, d'espace ou de couleur dans `blocks/` | Stylelint | P2 | Blocker | CI |
| FE-03 | Thème : pas de flash au chargement, choix mémorisé, `color-scheme` cohérent | Playwright, `colorScheme` forcé + `localStorage` | P3 | Must | CI |
| FE-04 | Tout le parcours sans JS : démo en séquence statique, formulaire expliqué, modale = page | Playwright `javaScriptEnabled: false` | P4 | Blocker | CI |
| FE-05 | JS total ≤ 20 ko compressés | taille de `dist/_astro/*.js` en CI | P4 | Blocker | CI |
| SEC-01 | En-têtes du §8.5 présents sur toutes les routes | test après déploiement, securityheaders.com A+ | P5 | Blocker | CI |
| SEC-02 | CSP sans erreur dans la console | Playwright collecte `console` et `securitypolicyviolation` | P5 | Blocker | CI |
| GDPR-01 | Aucun cookie, aucune requête tierce hors Umami | Playwright : `context.cookies()` vide, requêtes filtrées par domaine | P5 | Blocker | CI |
| GDPR-02 | Aucune saisie du formulaire transmise | Playwright intercepte le réseau pendant la soumission | P4 | Blocker | CI |
| GDPR-03 | `/confidentialite/` et `/mentions-legales/` au nom de Lemniscate | relecture | P5 | Must | studio |
| A11Y-01 | axe : 0 violation sur toutes les pages, états et thèmes | Playwright + axe | P4 | Blocker | CI |
| A11Y-02 | Démo jouable entièrement au clavier, annonces `aria-live`, focus au titre de l'écran | protocole manuel NVDA + VoiceOver | P6 | Blocker | studio |
| A11Y-03 | Formulaire : erreurs annoncées, liées, focus sur la première | protocole manuel + Playwright | P4 | Blocker | studio |
| A11Y-04 | Mouvement réduit : aucune animation, états finaux lisibles, minuterie de 900 ms supprimée | Playwright `reducedMotion: 'reduce'` + captures | P4 | Must | CI |
| A11Y-05 | Boucles animées avec bouton pause | revue + Playwright | P4 | Must | studio |
| A11Y-06 | Zoom 400 % et espacement de texte 1.4.12 sans perte | protocole manuel, 320 px | P6 | Must | studio |
| A11Y-07 | Déclaration d'accessibilité publiée | page `/accessibilite/` | P6 | Must | studio |
| PERF-01 | Lighthouse 100 × 4, LCP ≤ 1,2 s, TBT ≤ 50 ms, CLS ≤ 0,01 sur les 4 gabarits | Lighthouse CI, mobile, médiane de 3 passes | P4 | Blocker | CI |
| PERF-02 | Élément LCP = `<h1>` du hero | rapport Lighthouse | P3 | Must | CI |
| SEO-01 | Titre, description, canonique, Open Graph conformes au §8.3 | test Playwright sur `<head>` | P5 | Blocker | CI |
| SEO-02 | JSON-LD `FAQPage` identique au HTML, valide | Rich Results Test + test d'égalité du contenu | P5 | Must | studio |
| SEO-03 | `/salon/` en `noindex` et absent du plan du site | test Playwright + lecture de `sitemap-0.xml` | P5 | Must | CI |
| SEO-04 | Aperçu de partage correct | débogueurs LinkedIn et Facebook | P7 | Should | studio |
| ERR-01 | Page 404 servie avec le statut 404 | `curl -I` sur une URL inexistante | P5 | Must | CI |
| ERR-02 | Échec du presse-papiers géré dans la démo | Playwright, permission refusée | P4 | Should | CI |
| TEST-01 | Mesure : les 8 événements arrivent dans Umami avec leurs propriétés | parcours manuel en production, tableau Umami | P7 | Must | studio |
| OPS-01 | README du dépôt : installation, commandes, déploiement, régénération des tokens et de l'image de partage | relecture « à froid » le lendemain | P7 | Must | studio |

### 10.3 Feuille de route

Une tâche = une PR. Estimation totale : 7 à 8 jours de studio, hors photo.

| # | Tâche | Phase | Dépend de | Critères |
| --- | --- | --- | --- | --- |
| 1 | Initialiser le dépôt (Astro 7 statique, pnpm, TS strict, Prettier, Stylelint), décompresser le paquet d'assets | P0 | — | build vert |
| 2 | CI : lint, `astro check`, Vitest, Playwright, Lighthouse CI (budgets dès le départ) | P0 | 1 | pipeline ≤ 8 min |
| 3 | Bunny : Storage, Pull Zone, en-têtes, 404, règle salon ; workflow de déploiement | P0 | 1 | INFRA-01, 02 |
| 4 | `Base.astro` : `<head>`, thème, polices, icônes, lien d'évitement | P1 | 1 | FE-03 |
| 5 | Couches CSS : reset, global, compositions, utilitaires | P2 | 1 | FE-02 |
| 6 | Collections de contenu et schémas, saisie de la copie complète | P2 | 1 | FE-01 |
| 7 | Composants d'interface : Bouton, Logo, Symbole, Pastille, Icone | P2 | 5 | axe vert |
| 8 | En-tête, Hero, Preuve | P3 | 6, 7 | PERF-02 |
| 9 | Problème, Fonctionnement (sans démo), Témoignage | P3 | 6, 7 | photo en attente : image de remplacement à la bonne taille |
| 10 | Décideurs, Déploiement, Tarifs, FAQ (+ JSON-LD), Pied de page | P3 | 6, 7 | SEO-02 |
| 11 | Animations et `motion.ts` | P3 | 8–10 | A11Y-04, 05 |
| 12 | `demo-machine.ts` + tests, puis `<ostral-demo>` (ordinateur et téléphone) | P4 | 9 | A11Y-02, FE-04, ERR-02 |
| 13 | `classer()` + tests, puis `<ostral-form>` | P4 | 6 | A11Y-03, GDPR-02 |
| 14 | Modale du projet d'étude et page `/projet-etude/` | P4 | 7 | FE-04 |
| 15 | Barre fixe téléphone, variante `/salon/` | P4 | 8 | SEO-03 |
| 16 | Pages légales, 404, plan du site, robots | P5 | 6 | ERR-01, GDPR-03 |
| 17 | Umami et `analytics.ts`, CSP finale | P5 | 12–14 | SEC-01, 02, GDPR-01 |
| 18 | Recette : protocole manuel accessibilité, navigateurs, zoom | P6 | 1–17 | A11Y-02, 06, 07 |
| 19 | Mise en ligne, vérification des événements, aperçus de partage, README | P7 | 18 | TEST-01, SEO-04, OPS-01 |

Flux parallèles : la photo d'atelier (à générer et valider) avance pendant les tâches 1 à 8 ; elle est nécessaire au plus tard à la tâche 18. Chemin critique : 1 → 6 → 9 → 12 → 17 → 18 → 19.

### 10.4 Avant de valider

- La favicon à 4 segments est une proposition : à valider ou à remplacer par le fichier officiel.
- Domaine de production à fixer (valeur de `site`, `robots.txt`, canoniques).
- La variante salon passe par une route et non par un paramètre (ADR-007) : le QR code du stand doit pointer vers `/salon/`.
- La version téléphone dans Paper s'arrête à la section décideurs ; le reste suit le canevas (artboard Mobile-Page) jusqu'à ce que le quota Paper soit rétabli.
