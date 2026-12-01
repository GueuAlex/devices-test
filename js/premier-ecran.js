// Premier ecran selon le telephone : partie pure, testee
import { CONFIG } from './config.js';

// Un Android compatible passe par l'application de test : la page ne peut pas
// tester la lecture des stickers sans une fenetre d'autorisation de Chrome.
// Un Android trop ancien garde la page, qui donne son verdict tout de suite.
export function premierEcran(systeme, lienAndroid = CONFIG.lienAndroid) {
  if (systeme.plateforme === 'autre') return 'ordinateur';
  if (systeme.plateforme === 'android' && lienAndroid && systeme.compatible) return 'application-android';
  return 'accueil';
}
