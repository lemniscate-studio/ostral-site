# Utopia — configuration retenue

Calculateur : https://utopia.fyi/type/calculator?c=360,16,1.25,1280,16,1.414,4,0,&s=0.75|0.5|0.25,1.5|2|3|4|6,s-l|l-2xl&g=s,l,xl,12

| Réglage | Min | Max |
| --- | --- | --- |
| Largeur de fenêtre | 360 px | 1 280 px |
| Taille de base | 16 px | 16 px |
| Ratio | 1,25 (tierce majeure) | 1,414 (quarte augmentée) |
| Pas | 0 à 4 | 0 à 4 |

Pas négatifs non générés : ils passeraient sous le plancher de 14 px du design system. Les tailles fixes `--text-etiquette` (13 px, capitales), `--text-petit` (14 px) et `--text-chapo` (19 px) sont hors échelle.

Espaces : multiplicateurs 0,25 / 0,5 / 0,75 (3xs, 2xs, xs) et 1,5 / 2 / 3 / 4 / 6 (m, l, xl, 2xl, 3xl), paires adjacentes plus `s-l` et `l-2xl`. Grille : 12 colonnes, gouttière `--space-s-l`, conteneur 75rem (1 200 px, largeur des maquettes ; Utopia proposait 62rem).

Valeurs à 1 280 px : step-1 22,6 px, step-2 32 px, step-3 45,2 px, step-4 64 px. Ce sont les tailles du design system et du fichier Paper « Ostral ».

Pour régénérer : ouvrir le lien, modifier, copier le CSS dans `src/styles/tokens.css` en gardant les noms de variables et la partie couleurs.
