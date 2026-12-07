# Ostral — assets du site Astro

À décompresser à la racine du dépôt `ostral-site/` : l'arborescence est déjà celle du dépôt (spec, §3 et §9).

## Fichiers et destinations

| Fichier | Rôle |
| --- | --- |
| `src/assets/brand/logo.svg` | logotype en `currentColor` ; segment vert réglable par `--logo-segment` (défaut `#1DBB28`). Composant `Logo`. |
| `src/assets/brand/symbole.svg` | symbole (anneau à 8 segments), même principe. Composant `Symbole`. |
| `src/assets/brand/logo-clair.svg`, `logo-sombre.svg`, `logo-mono-encre.svg`, `logo-mono-blanc.svg`, `logo-sur-vert.svg` | fichiers de marque d'origine, couleurs figées (viewBox `0 10 3384 740`). Référence et exports, pas dans la page. |
| `src/assets/brand/symbole-clair.svg`, `symbole-sombre.svg` | symboles d'origine (viewBox `0 10 740 740`). |
| `src/assets/brand/icone-app.svg` | icône d'application 1 024 px, fond encre, rayon 230. |
| `src/assets/icons/*.svg` | 21 pictogrammes 24 × 24, trait 1,75, `currentColor`. Composant `Icone`. |
| `src/styles/main.css` | ordre des couches CUBE CSS et imports. Les imports de `reset`, `global` et `utilities` sont en commentaire : à créer en P2. |
| `src/styles/tokens.css` | Utopia (type, espaces, grille), palette, couleurs sémantiques claires et sombres, rayons, polices. Mêmes noms que les tokens du fichier Paper « Ostral ». |
| `src/styles/fonts.css` | `@font-face` des 4 polices + replis ajustés (CLS). |
| `src/styles/compositions.css` | `.wrapper`. |
| `public/fonts/*.woff2`, `OFL.txt` | Instrument Sans (variable) et Poppins 400, 500, 600, sous-ensemble latin, licence SIL OFL 1.1. |
| `public/favicon.svg` | **proposition** : anneau à 4 segments, encre ou papier selon le thème du système. À remplacer par `ostral-favicon-16.svg` s'il existe. |
| `public/favicon.ico` | 16, 32, 48 px. |
| `public/apple-touch-icon.png` | 180 px, fond plein. |
| `public/icon-192.png`, `icon-512.png`, `icon-512-maskable.png`, `site.webmanifest` | manifeste et icônes. |
| `public/og/ostral-partage.png` | image de partage 1 200 × 630. Alt : « Écran d'Ostral : un lot retracé de son fournisseur jusqu'à trois clients. » |
| `public/robots.txt`, `public/.well-known/tdmrep.json` | politique des robots d'IA (ADR-008). Remplacer `<domaine>`. |
| `docs/utopia.md` | configuration Utopia et lien du calculateur. |
| `docs/og-source.html` | source de l'image de partage : copier les 4 woff2 à côté, ouvrir dans Chrome à 1 200 × 630, capturer. |

## Balises à mettre dans `Base.astro`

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

## Manquant

Photo d'atelier de la section témoignage : 4:5, 1 600 × 2 000 px, à placer dans `src/assets/images/atelier.jpg`. Piste de prompt dans la spec, §9.
