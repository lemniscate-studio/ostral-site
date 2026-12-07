// Modale du projet d'étude (spec §6.3) : <dialog> natif, focus au titre, fermeture par Échap, bouton ou clic hors du panneau.
export function ouvrirModale(contexte: 'lien' | 'formulaire') {
  const dialog = document.querySelector<HTMLDialogElement>('#projet-etude');
  if (!dialog) return;
  dialog.dataset.contexte = contexte;
  dialog.showModal();
  dialog.querySelector<HTMLElement>('#projet-etude-titre')?.focus();
}

const dialog = document.querySelector<HTMLDialogElement>('#projet-etude');
// ponytail: closedby="any" n'est pas encore partout ; un clic sur le fond (la cible est le <dialog> lui-même) ferme.
dialog?.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
