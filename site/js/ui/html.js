// Petits outils de rendu HTML

const ENTITES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Toute donnee venue du benevole ou du navigateur passe par ici avant d'entrer dans le HTML
export function echapper(valeur) {
  return String(valeur ?? '').replace(/[&<>"']/g, (c) => ENTITES[c]);
}

export function bandeau(texte, { type = 'info', icone: ic = '' } = {}) {
  return `<div class="bn ${type}">${ic}<div>${texte}</div></div>`;
}
