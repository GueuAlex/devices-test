// Detection du systeme a partir de chaines reelles
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireSysteme, libelleSysteme } from '../site/js/tests/systeme.js';
import { deduireStickersIos, traduireErreur, testerLectureStickers } from '../site/js/tests/stickers.js';

const CHROME_ANDROID_REDUIT = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const indices = (version, modele) => ({
  platform: 'Android', platformVersion: version, model: modele,
  brands: [{ brand: 'Not_A Brand', version: '24' }, { brand: 'Chromium', version: '131' }, { brand: 'Google Chrome', version: '131' }],
});

test('android : version et modele viennent des indices du navigateur', () => {
  const s = lireSysteme(CHROME_ANDROID_REDUIT, indices('13.0.0', 'SM-A145F'));
  assert.equal(s.plateforme, 'android');
  assert.equal(s.version, '13');
  assert.equal(s.modele, 'SM-A145F');
  assert.equal(s.navigateur, 'Chrome 131');
  assert.equal(s.compatible, true);
  assert.equal(libelleSysteme(s), 'Android 13');
});

test('android 7 : incompatible', () => {
  const s = lireSysteme(CHROME_ANDROID_REDUIT, indices('7.1.2', 'HUAWEI Y6'));
  assert.equal(s.version, '7.1');
  assert.equal(s.compatible, false);
});

test('android 8 : compatible (limite basse)', () => {
  assert.equal(lireSysteme(CHROME_ANDROID_REDUIT, indices('8.0.0', 'X')).compatible, true);
});

test('chaine reduite sans indices : version inconnue, on laisse passer', () => {
  const s = lireSysteme(CHROME_ANDROID_REDUIT, null);
  assert.equal(s.majeur, null);
  assert.equal(s.modele, '');
  assert.equal(s.compatible, true);
});

test('firefox android : version lue dans la chaine', () => {
  const s = lireSysteme('Mozilla/5.0 (Android 12; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0', null);
  assert.equal(s.version, '12');
  assert.equal(s.navigateur, 'Firefox 133');
});

test('samsung internet : nom du navigateur', () => {
  const ua = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
  assert.equal(lireSysteme(ua, null).navigateur, 'Samsung Internet 27');
});

test('iphone sous iOS 17.6 avec Safari', () => {
  const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1';
  const s = lireSysteme(ua, null);
  assert.equal(s.plateforme, 'ios');
  assert.equal(s.version, '17.6');
  assert.equal(s.navigateur, 'Safari 17');
  assert.equal(s.compatible, true);
  assert.equal(deduireStickersIos(s), 'deduit_ok');
});

test('iOS 26 : la version de Safari remplace le systeme fige a 18.6', () => {
  const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';
  assert.equal(lireSysteme(ua, null).version, '26.1');
});

test('iOS 15.4 incompatible, iOS 15.5 compatible avec question du modele', () => {
  const ua = (v) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${v} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1`;
  assert.equal(lireSysteme(ua('15_4'), null).compatible, false);
  const s = lireSysteme(ua('15_5'), null);
  assert.equal(s.compatible, true);
  assert.equal(s.navigateur, 'Chrome 131');
  assert.equal(deduireStickersIos(s), 'question');
});

test('ordinateur : pas un telephone', () => {
  const ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
  const s = lireSysteme(ua, null);
  assert.equal(s.plateforme, 'autre');
  assert.equal(s.compatible, false);
});

test('erreurs du lecteur de stickers', () => {
  assert.equal(traduireErreur({ name: 'NotAllowedError' }), 'refuse');
  assert.equal(traduireErreur({ name: 'NotSupportedError' }), 'absent');
  assert.equal(traduireErreur({ name: 'NotReadableError' }), 'coupe');
  assert.equal(traduireErreur(new Error('x')), 'non_teste');
});

test('test des stickers : lecteur qui repond, puis lecteur absent', async () => {
  const fenetre = (comportement) => ({
    NDEFReader: class { async scan() { return comportement(); } },
  });
  assert.equal(await testerLectureStickers(fenetre(() => undefined)), 'ok');
  const absent = fenetre(() => { throw Object.assign(new Error(), { name: 'NotSupportedError' }); });
  assert.equal(await testerLectureStickers(absent), 'absent');
  assert.equal(await testerLectureStickers({}), 'non_teste');
});
