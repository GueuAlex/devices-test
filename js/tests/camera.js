// Camera arriere : ouverture, resolution, lampe

const RESOLUTION = { width: { ideal: 1280 }, height: { ideal: 720 } };

// Resultat : { etat: 'ok', flux, piste, resolution, lampe } ou { etat: 'refusee' | 'absente' | 'erreur' }
export async function ouvrirCameraArriere(medias = globalThis.navigator?.mediaDevices) {
  if (!medias?.getUserMedia) return { etat: 'erreur' };
  let flux;
  try {
    flux = await medias.getUserMedia({ audio: false, video: { facingMode: { exact: 'environment' }, ...RESOLUTION } });
  } catch (erreur) {
    if (erreur?.name !== 'OverconstrainedError' && erreur?.name !== 'NotFoundError') return { etat: etatErreur(erreur) };
    // Pas de camera declaree « arriere » : on prend celle qui existe et on regarde sa direction
    try {
      flux = await medias.getUserMedia({ audio: false, video: RESOLUTION });
    } catch (seconde) {
      return { etat: etatErreur(seconde) };
    }
    const direction = flux.getVideoTracks()[0]?.getSettings?.().facingMode;
    if (direction === 'user') {
      arreterFlux(flux);
      return { etat: 'absente' };
    }
  }
  const piste = flux.getVideoTracks()[0];
  const reglages = piste?.getSettings?.() || {};
  const capacites = piste?.getCapabilities?.() || {};
  return {
    etat: 'ok',
    flux,
    piste,
    resolution: reglages.width && reglages.height ? `${Math.max(reglages.width, reglages.height)} × ${Math.min(reglages.width, reglages.height)}` : '',
    lampe: capacites.torch === true,
  };
}

function etatErreur(erreur) {
  switch (erreur?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'refusee';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'absente';
    default:
      return 'erreur';
  }
}

export async function reglerLampe(piste, allumee) {
  try {
    await piste.applyConstraints({ advanced: [{ torch: allumee }] });
    return true;
  } catch {
    return false;
  }
}

export function arreterFlux(flux) {
  flux?.getTracks().forEach((piste) => piste.stop());
}
