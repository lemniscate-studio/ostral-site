# Ostral — site de lancement

Page de lancement statique (Astro 7) du module Traçabilité et rappel d'Ostral, entreprise fictive : projet d'étude de Lemniscate. Spécification complète : [docs/spec.md](docs/spec.md) ; assets livrés : [docs/assets.md](docs/assets.md).

## Prérequis

Node 22 LTS (`.nvmrc`), pnpm (version épinglée dans `package.json`, via Corepack).

```sh
pnpm install
pnpm exec playwright install chromium webkit
```

## Commandes

| Commande        | Rôle                                                      |
| --------------- | --------------------------------------------------------- |
| `pnpm dev`      | serveur de développement                                  |
| `pnpm build`    | build statique dans `dist/`                               |
| `pnpm lint`     | Prettier + Stylelint (tokens obligatoires dans `blocks/`) |
| `pnpm format`   | corrige le formatage                                      |
| `pnpm check`    | `astro check` (types, schémas de contenu)                 |
| `pnpm test`     | Vitest : tests unitaires et contrastes de `tokens.css`    |
| `pnpm test:e2e` | Playwright + axe (Chromium, WebKit ; 390 et 1 280 px)     |
| `pnpm lhci`     | Lighthouse CI sur `dist/` (budgets du §8.2)               |

## Déploiement

Hébergement identique au site Lemniscate : Bunny Storage servi par une Pull Zone, publié par GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). Le code ne lit aucune variable d'environnement : seuls les identifiants Bunny ci-dessous sont nécessaires.

À chaque push sur `main` (hors `docs/`, `tests/`, README et CI), ou à la main (Actions › Déploiement › Run workflow) :

1. **Approbation** : le job attend un relecteur de l'environnement GitHub `production`.
2. **Build** : `pnpm build` produit `dist/`.
3. **Envoi différentiel** ([`scripts/bunny-deploy.mjs`](scripts/bunny-deploy.mjs)) par l'API HTTP de stockage : seuls les fichiers nouveaux ou modifiés partent (manifeste `.deploy-manifest.json` dans la zone), ressources d'abord puis pages HTML, puis les fichiers absents du build sont supprimés de la zone.
4. **Purge complète** de la Pull Zone.
5. **Test de fumée** ([`scripts/smoke-test.sh`](scripts/smoke-test.sh)) : en-têtes de sécurité, 301 http → https, sans barre finale et `?ref=salon`, 404, `Cache-Control` par type de fichier.

Retour arrière : annuler le commit fautif sur `main` (`git revert`), puis approuver le déploiement qui suit.

### Environnement GitHub `production`

Settings › Environments › `production` : **Required reviewers** (vous), **Deployment branches** limitées à `main`.

| Nom                      | Type     | Valeur                                                                                       |
| ------------------------ | -------- | -------------------------------------------------------------------------------------------- |
| `BUNNY_STORAGE_ZONE`     | variable | nom de la zone de stockage du site                                                           |
| `BUNNY_STORAGE_ENDPOINT` | variable | Storage › zone › FTP & API Access › Hostname (ex. `storage.bunnycdn.com`, sans `https://`)   |
| `BUNNY_PULL_ZONE_ID`     | variable | CDN › Pull Zone : l'ID figure dans l'adresse de la page (`…/cdn/<ID>/…`)                     |
| `BUNNY_STORAGE_PASSWORD` | secret   | Storage › zone › FTP & API Access › Password (lecture-écriture)                              |
| `BUNNY_API_KEY`          | secret   | Account › API key (purge) ; elle donne accès à tout le compte Bunny : `production` seulement |

### Mise en place côté Bunny

1. **Zone de stockage** (Storage › Add Storage Zone), région principale Falkenstein ; si une autre région est choisie, reporter son nom d'hôte dans `BUNNY_STORAGE_ENDPOINT`.
2. **Pull Zone** (CDN › Add Pull Zone), origine : la zone de stockage, palier Standard.
   - Hostnames : `ostral.lemniscate.studio` (enregistrement **Pull Zone** dans Bunny DNS), **Verify & Activate SSL**, puis **Force SSL** (301 http → https).
   - Caching : durée de cache CDN longue (le déploiement purge) ; pas d'Optimizer ni de Perma-Cache.
3. **Page 404** : réglages de la zone de stockage › **Custom 404 File Path** `/404.html` (page livrée par la tâche 16 ; d'ici là, Bunny renvoie son propre 404).
4. **Règles Edge** de la Pull Zone, dans cet ordre (redirections et blocage d'abord).

| #   | Déclencheur                                                                                                                                                         | Action(s)                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Request URL `*/.deploy-manifest.json`                                                                                                                               | Block Request (le manifeste de déploiement n'a pas à être servi)                                                                      |
| 2   | Query String `*ref=salon*`                                                                                                                                          | Redirect `https://ostral.lemniscate.studio/salon/`, **301** (ADR-007, INFRA-03)                                                       |
| 3   | règle en **Match all** ; condition 1 : Request URL **Match none** `*/` ; condition 2 : Request URL **Match none** `*://*/*.*` (exclut les fichiers `.css`, `.png`…) | Redirect `https://%{Url.Hostname}%{Url.Path}/`, **301** (barre finale, `trailingSlash: 'always'`)                                     |
| 4   | Request URL `*`                                                                                                                                                     | Set Response Header × 6 : les en-têtes de sécurité ci-dessous (une action par en-tête)                                                |
| 5   | Request URL `*/`, `*.html`                                                                                                                                          | Override Cache Time 86 400 s ; Set Response Header `Cache-Control: public, max-age=0, s-maxage=86400`                                 |
| 6   | Request URL `*/_astro/*`, `*/fonts/*`                                                                                                                               | Set Response Header `Cache-Control: public, max-age=31536000, immutable`                                                              |
| 7   | Request URL `*/og/*`, `*/favicon.*`, `*/apple-touch-icon.png`, `*/icon-*.png`, `*/site.webmanifest`                                                                 | Set Response Header `Cache-Control: public, max-age=86400`                                                                            |
| 8   | Status Code `404`                                                                                                                                                   | Set Response Header `Cache-Control: public, max-age=300` (après la règle 5, qu'elle remplace pour une URL inconnue finissant par `/`) |

En-têtes de sécurité de la règle 4 (spec §8.5) : dans chaque action « Set Response Header », **Header name** puis **Header value**, copiée telle quelle, sans guillemets autour.

| Header name                  | Header value                                                                                                                                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Content-Security-Policy`    | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests` |
| `Strict-Transport-Security`  | `max-age=63072000; includeSubDomains; preload`                                                                                                                                                                               |
| `X-Content-Type-Options`     | `nosniff`                                                                                                                                                                                                                    |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`                                                                                                                                                                                            |
| `Permissions-Policy`         | `camera=(), microphone=(), geolocation=(), interest-cohort=()`                                                                                                                                                               |
| `Cross-Origin-Opener-Policy` | `same-origin`                                                                                                                                                                                                                |

`script-src 'self'` suppose qu'aucun script n'est écrit dans le HTML : Astro sort tous les scripts en fichiers (`assetsInlineLimit: 0` dans `astro.config.ts`) et la CI échoue si un `<script>` exécutable en ligne apparaît dans `dist/`. La CSP ci-dessus est provisoire : la tâche 17 y ajoute le hash du script de thème (`script-src`) et l'instance Umami (`script-src`, `connect-src`). Le test de fumée ne vérifie que les directives stables (`default-src`, `frame-ancestors`).

### Vérifier à la main

```sh
pnpm build
bash scripts/smoke-test.sh https://ostral.lemniscate.studio dist
```

Voir ce qu'un déploiement enverrait et supprimerait, sans rien écrire :

```sh
BUNNY_STORAGE_ZONE=… BUNNY_STORAGE_PASSWORD=… node scripts/bunny-deploy.mjs dist --dry-run
```
