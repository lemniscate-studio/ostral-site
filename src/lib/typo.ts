// Typographie française (copie) : espaces insécables là où une coupure de ligne serait fautive.
// - fine insécable (U+202F) avant ? ! ; et entre les groupes de chiffres (1 240) ;
// - insécable (U+00A0) avant : » % €, et après «.
// L'espace d'origine est exigé : une URL (?utm_…) ou une heure (07:42) n'est pas touchée.
const FINE = ' ';
const INSECABLE = ' ';

export function typo(texte: string): string {
  return texte
    .replace(/ +([?!;])/g, `${FINE}$1`)
    .replace(/ +([:»%€])/g, `${INSECABLE}$1`)
    .replace(/« +/g, `«${INSECABLE}`)
    .replace(/(\d) (?=\d{3}\b)/g, `$1${FINE}`);
}

/** Applique typo() à toutes les chaînes d'une donnée (objets et tableaux compris). */
export function typoProfonde<T>(valeur: T): T {
  if (typeof valeur === 'string') return typo(valeur) as T;
  if (Array.isArray(valeur)) return valeur.map(typoProfonde) as T;
  if (valeur && typeof valeur === 'object')
    return Object.fromEntries(Object.entries(valeur).map(([k, v]) => [k, typoProfonde(v)])) as T;
  return valeur;
}

/** Applique typo() au texte d'un HTML rendu (Markdown des pages légales), sans toucher aux balises. */
export function typoHtml(html: string): string {
  return html.replace(/>([^<]+)</g, (_, texte: string) => `>${typo(texte)}<`);
}
