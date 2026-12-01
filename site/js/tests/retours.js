// Son « entree validee » d'IziAdmin et vibration du poste de controle.
// A appeler depuis un geste du benevole : les navigateurs bloquent le son et la vibration sinon.

let son = null;

export function jouerSonValide() {
  son ??= new Audio('assets/valide.wav');
  son.currentTime = 0;
  return son.play().then(() => true, () => false);
}

// Safari sur iPhone ne propose pas la vibration aux pages web
export function vibrationDisponible() {
  return typeof globalThis.navigator?.vibrate === 'function';
}

export function vibrer() {
  if (!vibrationDisponible()) return false;
  return globalThis.navigator.vibrate([90, 70, 90]);
}
