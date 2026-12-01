// Regles du verdict : fonction pure, testee dans tests/verdict.test.mjs
import { CONFIG } from './config.js';

export const NIVEAU = Object.freeze({ VERT: 'vert', AMBRE: 'ambre', ROUGE: 'rouge' });

const STICKERS_A_VERIFIER = ['refuse', 'non_teste', 'inconnu', 'question'];

/*
  resultats = {
    systeme:  { plateforme, version, compatible },
    camera:   { etat: 'ok' | 'refusee' | 'absente' | 'erreur' | 'non_teste' },
    qr:       { etat: 'lu' | 'echec' | 'non_teste', ms },
    stickers: 'ok' | 'deduit_ok' | 'coupe' | 'absent' | 'refuse' | 'non_teste' | 'inconnu',
    son:       true | false | null,
    vibration: true | false | null,
  }
*/
export function calculerVerdict(resultats) {
  const conseils = conseilsPour(resultats);
  const raisonRouge = raisonBloquante(resultats);
  if (raisonRouge) {
    return {
      niveau: NIVEAU.ROUGE,
      titre: 'Non compatible',
      phrase: raisonRouge.phrase,
      resume: `Non compatible : ${raisonRouge.court}`,
      conseils: ['Pas d’inquiétude : envoyez votre résultat, un téléphone vous sera prêté le jour de l’événement.'],
    };
  }

  const { stickers, qr } = resultats;
  if (stickers === 'absent') {
    return {
      niveau: NIVEAU.AMBRE,
      titre: 'QR seulement',
      phrase: 'Ce téléphone ne lit pas les stickers : il pourra contrôler les billets QR, pas les billets stickers.',
      resume: 'QR seulement : ne lit pas les stickers',
      conseils,
    };
  }

  const stickersAVerifier = STICKERS_A_VERIFIER.includes(stickers);
  const qrAVerifier = qr.etat === 'non_teste';
  if (stickersAVerifier || qrAVerifier) {
    let phrase;
    let court;
    if (stickersAVerifier && qrAVerifier) {
      phrase = 'La caméra fonctionne. La lecture des QR codes et des stickers sera vérifiée avec vous sur place.';
      court = 'QR et stickers';
    } else if (stickersAVerifier) {
      phrase = 'Les billets QR, c’est bon. La lecture des stickers sera vérifiée avec vous sur place.';
      court = 'stickers';
    } else {
      phrase = 'La caméra et les stickers, c’est bon. La lecture d’un QR code sera vérifiée avec vous sur place.';
      court = 'QR';
    }
    return { niveau: NIVEAU.AMBRE, titre: 'À vérifier sur place', phrase, resume: `À vérifier sur place : ${court}`, conseils };
  }

  return {
    niveau: NIVEAU.VERT,
    titre: 'Compatible',
    phrase: `Ce téléphone pourra contrôler les billets QR et les billets stickers le ${CONFIG.evenement}.`,
    resume: 'Compatible : QR et stickers',
    conseils,
  };
}

function raisonBloquante({ systeme, camera, qr }) {
  if (!systeme.compatible) {
    if (systeme.plateforme === 'android') {
      return {
        phrase: `IziAdmin demande Android ${CONFIG.androidMin} ou plus récent ; ce téléphone est sous Android ${systeme.version}.`,
        court: `Android ${systeme.version}`,
      };
    }
    if (systeme.plateforme === 'ios') {
      const min = CONFIG.iosMin.join('.');
      return {
        phrase: `IziAdmin demande iOS ${min} ou plus récent ; ce téléphone est sous iOS ${systeme.version}.`,
        court: `iOS ${systeme.version}`,
      };
    }
    return { phrase: 'Ce test se fait sur le téléphone qui servira au contrôle.', court: 'pas un téléphone' };
  }
  if (camera.etat === 'absente') {
    return { phrase: 'Ce téléphone n’a pas de caméra arrière utilisable pour lire les QR codes.', court: 'pas de caméra arrière' };
  }
  if (camera.etat !== 'ok') {
    return { phrase: 'La caméra n’a pas pu être utilisée : sans elle, le téléphone ne lit pas les QR codes.', court: 'caméra inutilisable' };
  }
  if (qr.etat === 'echec') {
    const secondes = Math.round(CONFIG.delaiQrMs / 1000);
    return { phrase: `Le QR code de test n’a pas été lu en ${secondes} secondes.`, court: 'QR code non lu' };
  }
  return null;
}

function conseilsPour({ systeme, stickers, son, vibration }) {
  const conseils = [];
  if (stickers === 'coupe') conseils.push('La lecture des stickers est coupée sur ce téléphone : nous l’activerons avec vous sur place.');
  if (son === false) conseils.push('Son faible ou coupé : montez le volume au maximum le jour de l’événement.');
  if (vibration === false) conseils.push('Pas de vibration : gardez le son bien audible.');
  if (systeme.plateforme === 'ios') conseils.push(`Installez IziAdmin avant le ${CONFIG.evenement}.`);
  return conseils;
}
