// Regles du verdict et message WhatsApp
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerVerdict, NIVEAU } from '../site/js/verdict.js';
import { composerMessage, lienWhatsApp, creerReference, formaterDuree } from '../site/js/message.js';

const android = { plateforme: 'android', version: '13', majeur: 13, modele: 'SM-A145F', navigateur: 'Chrome 131', compatible: true };
const iphone = { plateforme: 'ios', version: '17.6', majeur: 17, modele: 'iPhone', navigateur: 'Safari 17', compatible: true };

const base = (autres = {}) => ({
  systeme: android,
  camera: { etat: 'ok', lampe: true },
  qr: { etat: 'lu', ms: 1240 },
  stickers: 'ok',
  son: true,
  vibration: true,
  ...autres,
});

test('tout va bien : vert', () => {
  const v = calculerVerdict(base());
  assert.equal(v.niveau, NIVEAU.VERT);
  assert.equal(v.titre, 'Compatible');
  assert.deepEqual(v.conseils, []);
});

test('stickers coupes : reste vert, avec conseil', () => {
  const v = calculerVerdict(base({ stickers: 'coupe' }));
  assert.equal(v.niveau, NIVEAU.VERT);
  assert.match(v.conseils[0], /activerons avec vous/);
});

test('son non entendu : ne bloque pas', () => {
  const v = calculerVerdict(base({ son: false, vibration: false }));
  assert.equal(v.niveau, NIVEAU.VERT);
  assert.equal(v.conseils.length, 2);
});

test('pas de lecteur de stickers : QR seulement', () => {
  const v = calculerVerdict(base({ stickers: 'absent' }));
  assert.equal(v.niveau, NIVEAU.AMBRE);
  assert.equal(v.titre, 'QR seulement');
});

test('stickers non testes ou autorisation refusee : a verifier sur place', () => {
  for (const stickers of ['non_teste', 'refuse', 'inconnu']) {
    const v = calculerVerdict(base({ stickers }));
    assert.equal(v.niveau, NIVEAU.AMBRE, stickers);
    assert.equal(v.resume, 'À vérifier sur place : stickers');
  }
});

test('QR non teste faute d’autre ecran : a verifier sur place', () => {
  const v = calculerVerdict(base({ qr: { etat: 'non_teste' } }));
  assert.equal(v.niveau, NIVEAU.AMBRE);
  assert.equal(v.resume, 'À vérifier sur place : QR');
  const deux = calculerVerdict(base({ qr: { etat: 'non_teste' }, stickers: 'non_teste' }));
  assert.equal(deux.resume, 'À vérifier sur place : QR et stickers');
});

test('rouge : systeme trop ancien, camera, QR non lu', () => {
  const vieux = calculerVerdict(base({ systeme: { ...android, version: '7', compatible: false } }));
  assert.equal(vieux.niveau, NIVEAU.ROUGE);
  assert.match(vieux.phrase, /Android 8 ou plus récent ; ce téléphone est sous Android 7/);
  assert.equal(calculerVerdict(base({ camera: { etat: 'absente' } })).resume, 'Non compatible : pas de caméra arrière');
  assert.equal(calculerVerdict(base({ camera: { etat: 'refusee' } })).niveau, NIVEAU.ROUGE);
  assert.equal(calculerVerdict(base({ qr: { etat: 'echec' } })).resume, 'Non compatible : QR code non lu');
});

test('rouge prime sur les stickers absents', () => {
  const v = calculerVerdict(base({ stickers: 'absent', qr: { etat: 'echec' } }));
  assert.equal(v.niveau, NIVEAU.ROUGE);
});

test('iphone : conseil d’installation', () => {
  const v = calculerVerdict(base({ systeme: iphone, stickers: 'deduit_ok', vibration: null }));
  assert.equal(v.niveau, NIVEAU.VERT);
  assert.match(v.conseils.at(-1), /Installez IziAdmin/);
});

test('message android complet', () => {
  const resultats = base();
  const texte = composerMessage({ nom: 'Aminata Koné', reference: '7F3K', verdict: calculerVerdict(resultats), resultats });
  assert.equal(texte, [
    '*Test IziAdmin · Aminata Koné*',
    '✅ Compatible : QR et stickers',
    'SM-A145F · Android 13 · Chrome 131',
    'Caméra ✓ · QR lu en 1,2 s · lampe ✓',
    'Stickers ✓ · son ✓ · vibration ✓',
    'réf. 7F3K',
  ].join('\n'));
});

test('message iphone : pas de ligne vibration, stickers deduits', () => {
  const resultats = base({ systeme: iphone, stickers: 'deduit_ok', vibration: null, camera: { etat: 'ok', lampe: false } });
  const texte = composerMessage({ nom: 'Jo', reference: 'ABCD', verdict: calculerVerdict(resultats), resultats });
  assert.match(texte, /iPhone · iOS 17\.6 · Safari 17/);
  assert.match(texte, /Caméra ✓ · QR lu en 1,2 s\n/);
  assert.match(texte, /Stickers ✓ · son ✓\n/);
});

test('systeme trop ancien : camera non testee plutot que refusee', () => {
  const resultats = base({
    systeme: { ...android, version: '7', compatible: false },
    camera: { etat: 'non_teste' },
    qr: { etat: 'non_teste' },
    stickers: 'non_teste',
    son: null,
    vibration: null,
  });
  const texte = composerMessage({ nom: 'K', reference: 'ABCD', verdict: calculerVerdict(resultats), resultats });
  assert.match(texte, /❌ Non compatible : Android 7/);
  assert.match(texte, /Caméra non testée · QR non testé/);
});

test('le message ne nomme jamais la technologie des stickers', () => {
  const cas = ['ok', 'coupe', 'absent', 'refuse', 'non_teste', 'inconnu'];
  for (const stickers of cas) {
    const resultats = base({ stickers });
    const v = calculerVerdict(resultats);
    const texte = composerMessage({ nom: 'X', reference: 'ABCD', verdict: v, resultats });
    const tout = [texte, v.titre, v.phrase, ...v.conseils].join(' ');
    assert.doesNotMatch(tout, /nfc|ndef|ntag/i, stickers);
  }
});

test('lien WhatsApp : numero nettoye ou choix de la discussion', () => {
  assert.equal(lienWhatsApp('a b', '+225 07 00'), 'https://wa.me/2250700?text=a%20b');
  assert.equal(lienWhatsApp('é', ''), 'https://wa.me/?text=%C3%A9');
});

test('reference : 4 caracteres sans ambiguite', () => {
  assert.equal(creerReference(() => [0, 1, 30, 31]), 'AB9A');
  assert.match(creerReference(), /^[A-HJKMNP-Z2-9]{4}$/);
});

test('duree au format francais', () => {
  assert.equal(formaterDuree(1240), '1,2 s');
});
