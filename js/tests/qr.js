// Lecture du QR code de test dans le flux video.
// Le decodeur du navigateur (Chrome Android) est prefere ; sinon jsQR, charge seulement si besoin (iPhone).

const LARGEUR_ANALYSE = 640;
const PAUSE_MS = 120;

async function creerDecodeur() {
  if ('BarcodeDetector' in globalThis) {
    try {
      const formats = await globalThis.BarcodeDetector.getSupportedFormats();
      if (formats.includes('qr_code')) {
        const detecteur = new globalThis.BarcodeDetector({ formats: ['qr_code'] });
        return async (video) => {
          const codes = await detecteur.detect(video);
          return codes[0]?.rawValue ?? null;
        };
      }
    } catch {
      // Decodeur du navigateur indisponible : on passe a jsQR
    }
  }
  await chargerJsQr();
  const toile = document.createElement('canvas');
  const contexte = toile.getContext('2d', { willReadFrequently: true });
  return async (video) => {
    if (!video.videoWidth) return null;
    const echelle = Math.min(1, LARGEUR_ANALYSE / video.videoWidth);
    toile.width = Math.round(video.videoWidth * echelle);
    toile.height = Math.round(video.videoHeight * echelle);
    contexte.drawImage(video, 0, 0, toile.width, toile.height);
    const image = contexte.getImageData(0, 0, toile.width, toile.height);
    return globalThis.jsQR(image.data, image.width, image.height, { inversionAttempts: 'dontInvert' })?.data ?? null;
  };
}

let chargement = null;
function chargerJsQr() {
  if (globalThis.jsQR) return Promise.resolve();
  chargement ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'vendor/jsQR.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('jsQR introuvable'));
    document.head.append(script);
  });
  return chargement;
}

/*
  Cherche le QR attendu jusqu'au delai.
  Resultat : { etat: 'lu', ms } | { etat: 'echec' } | { etat: 'annule' }
  autreQr(contenu) est appele quand un QR different est lu (un vrai billet par exemple).
*/
export async function chercherQr({ video, attendu, delaiMs, signal, autreQr }) {
  const decoder = await creerDecodeur();
  const debut = performance.now();
  let dernierAutre = null;
  while (!signal.aborted) {
    const ecoule = performance.now() - debut;
    if (ecoule > delaiMs) return { etat: 'echec' };
    let contenu = null;
    try {
      contenu = await decoder(video);
    } catch {
      contenu = null;
    }
    if (contenu === attendu) return { etat: 'lu', ms: Math.round(performance.now() - debut) };
    if (contenu && contenu !== dernierAutre) {
      dernierAutre = contenu;
      autreQr?.(contenu);
    }
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
  return { etat: 'annule' };
}
