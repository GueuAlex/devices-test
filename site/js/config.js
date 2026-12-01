// Reglages de la page de test : a relire avant chaque mise en ligne
export const CONFIG = Object.freeze({
  evenement: '13 décembre',

  // Contenu du QR code de test (assets/qr-test.svg). Il ne ressemble a aucun vrai billet.
  qrTest: 'IZIADMIN-TEST-TELEPHONE-2026',

  // Numero WhatsApp de coordination, au format international, chiffres seuls (ex : 2250700000000).
  // Vide : WhatsApp laisse le benevole choisir la discussion (le groupe des benevoles par exemple).
  whatsapp: '2250789062079',

  // APK de l'application de test (release GitHub de GueuAlex/izi-test, lien fixe vers la
  // derniere version). Vide : les Android font le test dans la page, comme les iPhone.
  lienAndroid: 'https://github.com/GueuAlex/izi-test/releases/latest/download/test-iziadmin.apk',

  // Lien d'installation d'IziAdmin sur iPhone (TestFlight ou App Store). Vide : pas de lien affiche.
  lienIphone: '',

  // Temps laisse pour lire le QR code de test
  delaiQrMs: 45000,

  // Systemes minimum d'IziAdmin (Android : minSdk 26 ; iOS : cible du Podfile)
  androidMin: 8,
  iosMin: [15, 5],
});
