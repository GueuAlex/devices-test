// Lecture des stickers : test sans sticker, la page verifie seulement que le lecteur repond.
// Sur Android, seul Chrome ouvre ce lecteur aux pages web ; sur iPhone, il est deduit d'iOS.

export function lecteurStickersAccessible(fenetre = globalThis) {
  return typeof fenetre.NDEFReader === 'function';
}

// Resultats possibles : 'ok', 'coupe', 'absent', 'refuse', 'non_teste'
export async function testerLectureStickers(fenetre = globalThis) {
  if (!lecteurStickersAccessible(fenetre)) return 'non_teste';
  const arret = new AbortController();
  try {
    const lecteur = new fenetre.NDEFReader();
    // Le navigateur demande l'autorisation, puis met le lecteur en attente : on l'arrete aussitot
    await lecteur.scan({ signal: arret.signal });
    return 'ok';
  } catch (erreur) {
    return traduireErreur(erreur);
  } finally {
    arret.abort();
  }
}

export function traduireErreur(erreur) {
  switch (erreur?.name) {
    case 'NotAllowedError': return 'refuse';
    case 'NotSupportedError': return 'absent';
    // Lecteur present mais coupe dans les reglages du telephone
    case 'NotReadableError': return 'coupe';
    default: return 'non_teste';
  }
}

// iPhone : tous les modeles qui recoivent iOS 16 ou plus lisent les stickers (iPhone 8 et suivants).
// Sous iOS 15, l'iPhone 6s et le SE de 1re generation ne les lisent pas : il faut demander le modele.
export function deduireStickersIos(systeme) {
  if (systeme.majeur === null) return 'inconnu';
  if (systeme.majeur >= 16) return 'deduit_ok';
  return 'question';
}

export const MODELES_IOS15 = Object.freeze([
  { id: '6s', libelle: 'iPhone 6s ou 6s Plus', stickers: 'absent' },
  { id: 'se1', libelle: 'iPhone SE (1re génération)', stickers: 'absent' },
  { id: '7', libelle: 'iPhone 7 ou 7 Plus', stickers: 'deduit_ok' },
  { id: '8+', libelle: 'iPhone 8 ou plus récent', stickers: 'deduit_ok' },
  { id: 'nsp', libelle: 'Je ne sais pas', detail: 'Le verdict dira « à vérifier sur place »', stickers: 'inconnu' },
]);
