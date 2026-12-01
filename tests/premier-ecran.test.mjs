// Choix du premier ecran selon le telephone
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { premierEcran } from '../site/js/premier-ecran.js';

const LIEN = 'https://exemple.test/test-iziadmin.apk';

test('android compatible : application de test', () => {
  assert.equal(premierEcran({ plateforme: 'android', compatible: true }, LIEN), 'application-android');
});

test('android trop ancien : la page, qui donne le verdict tout de suite', () => {
  assert.equal(premierEcran({ plateforme: 'android', compatible: false }, LIEN), 'accueil');
});

test('android sans lien configure : test dans la page', () => {
  assert.equal(premierEcran({ plateforme: 'android', compatible: true }, ''), 'accueil');
});

test('iphone : test dans la page', () => {
  assert.equal(premierEcran({ plateforme: 'ios', compatible: true }, LIEN), 'accueil');
});

test('ordinateur : ecran dedie', () => {
  assert.equal(premierEcran({ plateforme: 'autre', compatible: false }, LIEN), 'ordinateur');
});
