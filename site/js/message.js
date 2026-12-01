// Message WhatsApp envoye a la coordination : meme format pour tous les benevoles
import { CONFIG } from './config.js';
import { NIVEAU } from './verdict.js';
import { libelleSysteme } from './tests/systeme.js';

const EMOJI = { [NIVEAU.VERT]: '✅', [NIVEAU.AMBRE]: '🟠', [NIVEAU.ROUGE]: '❌' };

const STICKERS = {
  ok: '✓',
  deduit_ok: '✓',
  coupe: 'à activer',
  absent: '✗',
  refuse: 'non testés',
  non_teste: 'non testés',
  inconnu: 'à vérifier',
  question: 'à vérifier',
};

export function composerMessage({ nom, reference, verdict, resultats }) {
  const { systeme, camera, qr, stickers, son, vibration } = resultats;
  const appareil = [systeme.modele, libelleSysteme(systeme), systeme.navigateur].filter(Boolean).join(' · ');

  const ligneCamera = [camera.etat === 'non_teste' ? 'Caméra non testée' : `Caméra ${marque(camera.etat === 'ok')}`, texteQr(qr)];
  if (camera.lampe === true) ligneCamera.push('lampe ✓');

  const ligneRetours = [`Stickers ${STICKERS[stickers] || 'non testés'}`, `son ${oui(son)}`];
  if (systeme.plateforme !== 'ios') ligneRetours.push(`vibration ${oui(vibration)}`);

  return [
    `*Test IziAdmin · ${nom}*`,
    `${EMOJI[verdict.niveau]} ${verdict.resume}`,
    appareil,
    ligneCamera.join(' · '),
    ligneRetours.join(' · '),
    `réf. ${reference}`,
  ].join('\n');
}

function texteQr(qr) {
  if (qr.etat === 'lu') return `QR lu en ${formaterDuree(qr.ms)}`;
  if (qr.etat === 'echec') return 'QR non lu';
  return 'QR non testé';
}

function marque(vrai) {
  return vrai ? '✓' : '✗';
}

function oui(valeur) {
  if (valeur === true) return '✓';
  if (valeur === false) return '✗';
  return 'non testé';
}

export function formaterDuree(ms) {
  return `${(ms / 1000).toFixed(1).replace('.', ',')} s`;
}

// Lien wa.me : vers le numero de coordination s'il est regle, sinon WhatsApp laisse choisir la discussion
export function lienWhatsApp(texte, numero = CONFIG.whatsapp) {
  const chiffres = String(numero || '').replace(/\D/g, '');
  return `https://wa.me/${chiffres}?text=${encodeURIComponent(texte)}`;
}

// Reference courte, sans caracteres ambigus (0/O, 1/I/L)
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function creerReference(aleatoire = (n) => crypto.getRandomValues(new Uint8Array(n))) {
  return Array.from(aleatoire(4), (octet) => ALPHABET[octet % ALPHABET.length]).join('');
}
