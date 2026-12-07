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

Le déploiement (Bunny) arrive avec la tâche 3 de la feuille de route.
