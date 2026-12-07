// Géométrie des schémas « fournisseur → lots → clients » (hero et démo) : colonnes de cartes centrées
// verticalement, reliées par des courbes. Les tracés suivent la même géométrie que la CSS des blocs.
export interface Geometrie {
  largeur: number; // largeur totale du schéma
  colonne: number; // largeur d'une carte
  carte: number; // hauteur d'une carte
  ecart: number; // espace vertical entre deux cartes
}

/** Centres verticaux de n cartes, centrées dans la hauteur de la plus longue colonne. */
export function centres(n: number, max: number, g: Geometrie): number[] {
  const hauteur = (k: number) => k * g.carte + (k - 1) * g.ecart;
  const decalage = (hauteur(max) - hauteur(n)) / 2;
  return Array.from({ length: n }, (_, i) => decalage + i * (g.carte + g.ecart) + g.carte / 2);
}

/** Tracés SVG : la source vers chaque lot, puis chaque lot vers les clients qui l'ont reçu. */
export function liens(lots: number, clients: number, livraisons: [number, number][], g: Geometrie) {
  const max = Math.max(1, lots, clients);
  const [source] = centres(1, max, g);
  const yl = centres(lots, max, g);
  const yc = centres(clients, max, g);
  const x = [0, (g.largeur - g.colonne) / 2, g.largeur - g.colonne].map((v) => v);
  const courbe = (x1: number, y1: number, x2: number, y2: number) => {
    const m = (x1 + x2) / 2;
    return `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
  };
  return {
    hauteur: Math.max(...yl, ...yc) + g.carte / 2,
    traces: [
      ...yl.map((y) => courbe(x[0] + g.colonne, source, x[1], y)),
      ...livraisons.map(([l, c]) => courbe(x[1] + g.colonne, yl[l], x[2], yc[c])),
    ],
  };
}

/** Qui a reçu quoi : couples (lot, client) d'après la colonne « Lots reçus » du dossier. */
export function livraisonsDepuis(lots: string[], clients: { lots: string }[]): [number, number][] {
  return clients.flatMap((c, ci) =>
    c.lots.split(',').map((l): [number, number] => [lots.indexOf(l.trim()), ci]),
  );
}
