// Parcours du test : etat, enchainement des ecrans et actions du benevole
import { CONFIG } from './config.js';
import { detecterSysteme } from './tests/systeme.js';
import { ouvrirCameraArriere, reglerLampe, arreterFlux } from './tests/camera.js';
import { chercherQr } from './tests/qr.js';
import { lecteurStickersAccessible, testerLectureStickers, deduireStickersIos, MODELES_IOS15 } from './tests/stickers.js';
import { jouerSonValide, vibrer, vibrationDisponible } from './tests/retours.js';
import { calculerVerdict } from './verdict.js';
import { composerMessage, lienWhatsApp, creerReference } from './message.js';
import { premierEcran } from './premier-ecran.js';
import * as ecrans from './ui/ecrans.js';
import { ecranVerdict, CLASSE_FOND } from './ui/ecran-verdict.js';
import { prochaineEtape } from './ui/lignes.js';

const racine = document.getElementById('app');
const fondCamera = document.getElementById('fond-camera');
const video = fondCamera.querySelector('video');

const etat = {
  ecran: 'accueil',
  nom: '',
  erreurNom: false,
  reference: creerReference(),
  systeme: null,
  lecteurStickers: false,
  camera: { etat: 'non_teste', resolution: '', lampe: null },
  cameraFaite: false,
  qr: { etat: 'non_teste', ms: null },
  qrFait: false,
  stickers: null,
  // Test dans la page sans l'etape des stickers (application impossible a installer)
  sansStickers: false,
  modeleIos: null,
  son: null,
  vibration: null,
  vibrationPossible: vibrationDisponible(),
  retoursFaits: false,
  occupe: false,
  lienCopie: false,
  scan: { restantMs: CONFIG.delaiQrMs, autreQr: false, lampeAllumee: false },
};

// Ressources de la camera, hors de l'etat affiche
let camera = null;
let arretScan = null;

/* ---------- Rendu ---------- */

function afficher(ecran) {
  if (ecran) etat.ecran = ecran;
  const vueCamera = etat.ecran === 'lecture-qr';
  fondCamera.hidden = !vueCamera;

  if (etat.ecran === 'verdict') {
    const resultats = resultatsActuels();
    const verdict = calculerVerdict(resultats);
    const message = composerMessage({ nom: etat.nom, reference: etat.reference, verdict, resultats });
    document.body.className = CLASSE_FOND[verdict.niveau];
    racine.innerHTML = ecranVerdict({ verdict, resultats, reference: etat.reference, lien: lienWhatsApp(message) });
  } else {
    document.body.className = vueCamera ? 'cam' : '';
    racine.innerHTML = RENDUS[etat.ecran](etat);
  }
  racine.querySelector('h1')?.focus({ preventScroll: true });
}

const RENDUS = {
  accueil: ecrans.accueil,
  'application-android': ecrans.applicationAndroid,
  ordinateur: ecrans.ordinateur,
  'autre-navigateur': ecrans.autreNavigateur,
  etapes: ecrans.etapes,
  'camera-refusee': ecrans.cameraRefusee,
  'lecture-qr': ecrans.lectureQr,
  'qr-non-lu': ecrans.qrNonLu,
  'modele-iphone': ecrans.modeleIphone,
  'son-vibration': ecrans.sonEtVibration,
};

function resultatsActuels() {
  return {
    systeme: etat.systeme,
    camera: etat.camera,
    qr: etat.qr,
    stickers: etat.stickers ?? 'non_teste',
    son: etat.son,
    vibration: etat.systeme.plateforme === 'ios' ? null : etat.vibration,
  };
}

/* ---------- Demarrage ---------- */

async function demarrer() {
  etat.systeme = await detecterSysteme();
  etat.lecteurStickers = lecteurStickersAccessible();
  afficher(premierEcran(etat.systeme));
}

function lancerTests(nom) {
  etat.nom = nom.trim().replace(/\s+/g, ' ');
  if (etat.nom.length < 2) {
    etat.erreurNom = true;
    afficher('accueil');
    return;
  }
  etat.erreurNom = false;
  // Un systeme trop ancien suffit au verdict
  if (!etat.systeme.compatible) {
    afficher('verdict');
    return;
  }
  if (etat.systeme.plateforme === 'ios') {
    const deduit = deduireStickersIos(etat.systeme);
    etat.stickers = deduit === 'question' ? null : deduit;
  }
  if (etat.systeme.plateforme === 'android' && etat.sansStickers) {
    etat.stickers = 'non_teste';
  } else if (etat.systeme.plateforme === 'android' && !etat.lecteurStickers) {
    afficher('autre-navigateur');
    return;
  }
  afficher('etapes');
}

/* ---------- Camera et QR code ---------- */

async function testerCamera() {
  etat.occupe = true;
  afficher();
  fermerCamera();
  const resultat = await ouvrirCameraArriere();
  etat.occupe = false;
  etat.camera = { etat: resultat.etat, resolution: resultat.resolution || '', lampe: resultat.lampe ?? null };
  if (resultat.etat !== 'ok') {
    afficher('camera-refusee');
    return;
  }
  etat.cameraFaite = true;
  camera = resultat;
  video.srcObject = resultat.flux;
  try {
    await video.play();
  } catch {
    // Lecture automatique refusee : l'image peut rester figee, le decodage lit quand meme
  }
  lancerLectureQr();
}

async function lancerLectureQr() {
  etat.scan = { restantMs: CONFIG.delaiQrMs, autreQr: false, lampeAllumee: false };
  afficher('lecture-qr');
  arretScan = new AbortController();
  const debut = performance.now();
  const minuteur = setInterval(() => {
    etat.scan.restantMs = CONFIG.delaiQrMs - (performance.now() - debut);
    const compte = document.getElementById('compte-a-rebours');
    if (compte) compte.textContent = ecrans.formaterRestant(etat.scan.restantMs);
  }, 250);

  const resultat = await chercherQr({
    video,
    attendu: CONFIG.qrTest,
    delaiMs: CONFIG.delaiQrMs,
    signal: arretScan.signal,
    autreQr: () => {
      etat.scan.autreQr = true;
      document.getElementById('autre-qr')?.removeAttribute('hidden');
    },
  }).catch(() => ({ etat: 'echec' }));
  clearInterval(minuteur);
  if (resultat.etat === 'annule') return;

  fermerCamera();
  if (resultat.etat === 'lu') {
    etat.qr = { etat: 'lu', ms: resultat.ms };
    etat.qrFait = true;
    vibrer();
    afficher('etapes');
  } else {
    afficher('qr-non-lu');
  }
}

function fermerCamera() {
  arretScan?.abort();
  arretScan = null;
  if (camera) {
    arreterFlux(camera.flux);
    camera = null;
  }
  video.srcObject = null;
}

/* ---------- Actions du benevole ---------- */

const ACTIONS = {
  'copier-lien': async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      etat.lienCopie = true;
    } catch {
      etat.lienCopie = false;
    }
    afficher();
  },
  'test-navigateur': () => {
    etat.sansStickers = true;
    afficher('accueil');
  },
  'sans-chrome': () => {
    etat.stickers = 'non_teste';
    afficher('etapes');
  },
  camera: () => testerCamera(),
  'sans-camera': () => {
    etat.cameraFaite = true;
    etat.qrFait = true;
    etat.qr = { etat: 'non_teste', ms: null };
    afficher('verdict');
  },
  'sans-qr': () => {
    fermerCamera();
    etat.cameraFaite = true;
    etat.qrFait = true;
    etat.qr = { etat: 'non_teste', ms: null };
    afficher('etapes');
  },
  'qr-echec': () => {
    etat.qrFait = true;
    etat.qr = { etat: 'echec', ms: null };
    afficher('verdict');
  },
  lampe: async (bouton) => {
    if (!camera?.piste) return;
    const allumee = !etat.scan.lampeAllumee;
    if (await reglerLampe(camera.piste, allumee)) {
      etat.scan.lampeAllumee = allumee;
      bouton.setAttribute('aria-pressed', String(allumee));
    }
  },
  stickers: async () => {
    etat.occupe = true;
    afficher();
    etat.stickers = await testerLectureStickers();
    etat.occupe = false;
    afficher('etapes');
  },
  'modele-ios': () => afficher('modele-iphone'),
  'choisir-modele': (bouton) => {
    etat.modeleIos = bouton.dataset.modele;
    afficher();
  },
  'valider-modele': () => {
    const modele = MODELES_IOS15.find((m) => m.id === etat.modeleIos);
    if (!modele) return;
    etat.stickers = modele.stickers;
    afficher('etapes');
  },
  retours: () => {
    // Dans le geste du benevole : les navigateurs l'exigent pour le son et la vibration
    jouerSonValide();
    vibrer();
    afficher('son-vibration');
  },
  rejouer: () => {
    jouerSonValide();
    vibrer();
  },
  repondre: (bouton) => {
    etat[bouton.dataset.cle] = bouton.dataset.valeur === 'oui';
    afficher();
  },
  verdict: () => {
    if (etat.ecran === 'son-vibration') etat.retoursFaits = true;
    if (prochaineEtape(etat) === 'fin' || etat.ecran === 'son-vibration') afficher('verdict');
  },
  recommencer: () => location.reload(),
};

racine.addEventListener('click', (evenement) => {
  const bouton = evenement.target.closest('[data-action]');
  if (!bouton || bouton.disabled) return;
  ACTIONS[bouton.dataset.action]?.(bouton);
});

racine.addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  const formulaire = evenement.target;
  if (formulaire.dataset.form === 'accueil') lancerTests(formulaire.elements.nom.value);
});

// Camera coupee si le benevole quitte la page en plein test
document.addEventListener('visibilitychange', () => {
  if (document.hidden && etat.ecran === 'lecture-qr') {
    fermerCamera();
    afficher('etapes');
  }
});

demarrer();
