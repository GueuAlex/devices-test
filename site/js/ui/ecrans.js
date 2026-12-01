// Ecrans du parcours. Chaque fonction recoit l'etat et renvoie le HTML de l'ecran.
// Les boutons portent data-action, traite par app.js.
import { CONFIG } from '../config.js';
import { MODELES_IOS15 } from '../tests/stickers.js';
import { icone } from './icones.js';
import { echapper, bandeau } from './html.js';
import { lignesEtapes, prochaineEtape, progression } from './lignes.js';

const titre = (texte, classe = 'd2') => `<h1 class="${classe}" tabindex="-1">${texte}</h1>`;
const barre = (texte, droite = '') => `<header class="bar"><h1 tabindex="-1">${texte}</h1>${droite}</header>`;

export function accueil(etat) {
  return `
    <div class="halo"><div class="wm">izi<b>admin</b></div><p>Test de compatibilité · ${CONFIG.evenement}</p></div>
    <div class="c g8">
      ${titre('Votre téléphone peut-il contrôler les entrées ?')}
      <p class="s">Deux minutes. Rien n’est installé, rien n’est enregistré sur le téléphone.</p>
    </div>
    <form class="c g16" data-form="accueil" novalidate>
      <label class="fld"><span>Votre prénom et votre nom</span>
        <input class="in" name="nom" autocomplete="name" autocapitalize="words" maxlength="60" required value="${echapper(etat.nom)}">
      </label>
      ${etat.erreurNom ? bandeau('Indiquez votre nom : il permet de reconnaître votre résultat.', { type: 'err', icone: icone('info') }) : ''}
      ${bandeau('Gardez le <b>QR code de test</b> à portée : sur l’affiche des bénévoles, ou ouvert sur un autre écran.', { icone: icone('qr') })}
      <button class="btn" type="submit">${icone('check')}Lancer les tests</button>
    </form>
    <a class="lnk mta" href="qr.html">Afficher le QR code de test sur cet écran</a>`;
}

export function applicationAndroid() {
  const etapes = [
    ['Téléchargez l’application', 'Si Chrome prévient, touchez « Télécharger quand même »'],
    ['Ouvrez le fichier', 'Touchez « Ouvrir » à la fin du téléchargement'],
    ['Autorisez l’installation', 'Touchez « Paramètres », activez « Autoriser depuis cette source », puis revenez'],
    ['Installez, puis ouvrez « Test IziAdmin »', 'Si Play Protect s’affiche : « Plus de détails », puis « Installer quand même »'],
  ];
  const liste = etapes.map(([t, d], i) =>
    `<div class="li"><span class="bub">${i + 1}</span><div class="grow"><b>${t}</b><span>${d}</span></div></div>`).join('');
  return `
    <div class="halo"><div class="wm">izi<b>admin</b></div><p>Test de compatibilité · ${CONFIG.evenement}</p></div>
    <div class="c g8">
      ${titre('Installez l’application de test')}
      <p class="s">Sur Android, le test se fait dans une petite application. Elle s’installe en une minute et ne contacte aucun serveur.</p>
    </div>
    <a class="btn" href="${echapper(CONFIG.lienAndroid)}">${icone('telecharger')}Télécharger l’application</a>
    <div class="card">${liste}</div>
    ${bandeau('Ces alertes sont normales : l’application ne vient pas du Play Store. Vous pourrez la supprimer après le test.', { icone: icone('info') })}
    <button class="lnk" type="button" data-action="test-navigateur">Je ne peux pas installer l’application</button>`;
}

export function ordinateur() {
  return `
    <div class="c ctr g16 mt8">
      <span class="seal doux">${icone('telephone', 'z44')}</span>
      ${titre('Ouvrez ce lien sur votre téléphone')}
      <p class="s">Ce test vérifie le téléphone qui servira au contrôle des entrées. Ouvrez le lien reçu sur WhatsApp depuis ce téléphone.</p>
    </div>
    ${bandeau('Cet écran peut servir à afficher le <b>QR code de test</b> pendant que vous testez le téléphone.', { icone: icone('qr') })}
    <a class="btn mta" href="qr.html">${icone('qr')}Afficher le QR code de test</a>`;
}

export function autreNavigateur(etat) {
  const intention = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
  // Chrome ouvert dans la fenetre d'une autre application (WhatsApp, Facebook...) n'offre pas ce test
  const fenetreChrome = etat.systeme.navigateur.startsWith('Chrome');
  const explication = fenetreChrome
    ? 'Cette fenêtre ne permet pas de tester la lecture des stickers : ouvrez le lien directement dans l’application Chrome.'
    : `Ce navigateur (${echapper(etat.systeme.navigateur)}) ne permet pas de tester la lecture des stickers. Chrome est installé sur la plupart des téléphones Android.`;
  return `
    <div class="c g16 mt8">
      <span class="seal alerte">${icone('globe', 'z44')}</span>
      <div class="c g8">
        ${titre('Ouvrez ce lien dans Chrome')}
        <p class="s">${explication}</p>
      </div>
    </div>
    <div class="card">
      <div class="li"><span class="bub">1</span><div class="grow"><b>Touchez « Ouvrir dans Chrome »</b><span>Ou copiez le lien et collez-le dans Chrome</span></div></div>
      <div class="li"><span class="bub">2</span><div class="grow"><b>Recommencez le test</b><span>Il ne prend que deux minutes</span></div></div>
    </div>
    <div class="c g8 mta">
      <a class="btn" href="${echapper(intention)}">${icone('globe')}Ouvrir dans Chrome</a>
      <button class="btn o" type="button" data-action="copier-lien">${icone('lien')}${etat.lienCopie ? 'Lien copié' : 'Copier le lien'}</button>
      <button class="lnk" type="button" data-action="sans-chrome">Continuer sans tester les stickers</button>
    </div>`;
}

export function etapes(etat) {
  const { faites, total } = progression(etat);
  const suivante = prochaineEtape(etat);
  const lignes = lignesEtapes(etat).map((l) => `
      <div class="li${l.statut === 'attente' ? ' attente' : ''}">
        <span class="bub ${classeBulle(l.statut)}">${icone(l.icone)}</span>
        <div class="grow"><b>${l.titre}</b><span>${echapper(l.detail)}</span></div>
        ${l.puce ? `<span class="chip ${classePuce(l.statut)}">${l.statut === 'ok' ? icone('check', 'z16') : ''}${l.puce}</span>` : ''}
      </div>`).join('');

  return `
    ${barre('Tests en cours', `<span class="s num">${faites} / ${total}</span>`)}
    <div class="pg" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${faites}"><span style="width:${Math.round((faites / total) * 100)}%"></span></div>
    <div class="card">${lignes}</div>
    <div class="c g12 mta">${actionSuivante(etat, suivante)}</div>`;
}

function classeBulle(statut) {
  return { ok: 'ok', warn: 'warn', err: 'err' }[statut] || '';
}

function classePuce(statut) {
  return { ok: 'ok', warn: 'warn', err: 'err', cours: 'brand' }[statut] || '';
}

function actionSuivante(etat, suivante) {
  const ios = etat.systeme.plateforme === 'ios';
  const occupe = etat.occupe ? ' disabled' : '';
  const notes = [];
  if (etat.stickers === 'coupe') {
    notes.push(bandeau('Votre téléphone sait lire les billets stickers. La fonction est coupée : nous l’activerons avec vous le jour de l’événement, rien à faire maintenant.', { icone: icone('info') }));
  }

  switch (suivante) {
    case 'camera':
      return `${bandeau('Le navigateur va demander l’accès à la caméra : touchez <b>« Autoriser »</b>. Elle sert seulement au test et s’éteint juste après.', { icone: icone('info') })}
        <button class="btn" type="button" data-action="camera"${occupe}>${icone('camera')}Tester la caméra</button>`;
    case 'qr':
      return `<button class="btn" type="button" data-action="camera"${occupe}>${icone('qr')}Lire le QR code de test</button>
        <button class="lnk" type="button" data-action="sans-qr">Je n’ai pas d’autre écran</button>`;
    case 'stickers':
      if (ios) {
        return `${bandeau('Sur iPhone, une page web ne peut pas tester la lecture des stickers. Elle est déduite de la version d’iOS.', { icone: icone('info') })}
          <button class="btn" type="button" data-action="modele-ios">Continuer</button>`;
      }
      return `${bandeau('Chrome va demander une autorisation pour les stickers : touchez <b>« Autoriser »</b>. Aucun sticker n’est nécessaire.', { icone: icone('info') })}
        <button class="btn" type="button" data-action="stickers"${occupe}>${icone('sticker')}${etat.occupe ? 'Test en cours…' : 'Tester la lecture des stickers'}</button>`;
    case 'retours':
      return `${notes.join('')}${bandeau(ios
        ? 'Montez le volume : le téléphone va jouer le son « entrée validée » du poste de contrôle.'
        : 'Montez le volume : le téléphone va jouer le son « entrée validée » et vibrer, comme au poste de contrôle.', { icone: icone('son') })}
        <button class="btn" type="button" data-action="retours">${icone('son')}${ios ? 'Tester le son' : 'Tester le son et la vibration'}</button>`;
    default:
      return `<button class="btn" type="button" data-action="verdict">Voir le résultat</button>`;
  }
}

export function cameraRefusee(etat) {
  const ios = etat.systeme.plateforme === 'ios';
  const absente = etat.camera.etat === 'absente';
  if (absente) {
    return `
      ${barre('Caméra')}
      ${bandeau('<b>Aucune caméra arrière trouvée.</b> Le contrôle des entrées a besoin de la caméra arrière pour lire les QR codes.', { type: 'err', icone: icone('camera') })}
      <div class="c g8 mta">
        <button class="btn" type="button" data-action="camera">${icone('rejouer')}Réessayer</button>
        <button class="lnk" type="button" data-action="sans-camera">Continuer sans caméra</button>
      </div>`;
  }
  const etapesIos = [
    ['Touchez « aA »', 'À gauche de l’adresse, en bas ou en haut'],
    ['Réglages du site web › Caméra', 'Choisissez « Autoriser »'],
    ['Revenez ici', 'Puis touchez « Réessayer »'],
  ];
  const etapesAndroid = [
    ['Touchez l’icône des réglages', 'À gauche de l’adresse, en haut'],
    ['Autorisations › Caméra', 'Choisissez « Autoriser »'],
    ['Revenez ici', 'Puis touchez « Réessayer »'],
  ];
  const liste = (ios ? etapesIos : etapesAndroid).map(([t, d], i) =>
    `<div class="li"><span class="bub">${i + 1}</span><div class="grow"><b>${t}</b><span>${d}</span></div></div>`).join('');
  return `
    ${barre('Caméra')}
    ${bandeau('<b>Caméra refusée.</b> Sans caméra, le téléphone ne peut pas lire les QR codes au poste.', { type: 'err', icone: icone('camera') })}
    <div class="card">${liste}</div>
    ${ios ? '<p class="xs">Autre possibilité : Réglages de l’iPhone › Safari › Caméra › Autoriser.</p>' : ''}
    <div class="c g8 mta">
      <button class="btn" type="button" data-action="camera">${icone('rejouer')}Réessayer</button>
      <button class="lnk" type="button" data-action="sans-camera">Continuer sans caméra</button>
    </div>`;
}

export function lectureQr(etat) {
  const { scan } = etat;
  return `
    <div class="r">
      <span class="chip">${icone('qr', 'z16')}Test du QR code</span>
      <span class="grow"></span>
      <span class="mono num" id="compte-a-rebours" aria-live="off">${formaterRestant(scan.restantMs)}</span>
    </div>
    <div class="grow c ctr g16" style="justify-content:center">
      <div class="finder" aria-hidden="true"><span class="tl"></span><span class="tr"></span><span class="bl"></span><span class="br"></span></div>
      <div class="c ctr g8">
        ${titre('Visez le QR code de test', 'd3')}
        <p class="s">Sur l’affiche, ou sur un autre écran</p>
      </div>
      <p class="alerte-qr" id="autre-qr" role="status"${scan.autreQr ? '' : ' hidden'}>Ce QR code n’est pas celui du test.</p>
    </div>
    <div class="c ctr g8">
      ${etat.camera.lampe ? `<button class="rb" type="button" data-action="lampe" aria-pressed="${scan.lampeAllumee}" aria-label="Lampe">${icone('lampe')}</button><span class="rb-l">Lampe</span>` : ''}
      <button class="lnk" type="button" data-action="sans-qr">Je n’ai pas d’autre écran</button>
    </div>`;
}

export function formaterRestant(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `0:${String(s).padStart(2, '0')}`;
}

export function qrNonLu() {
  const secondes = Math.round(CONFIG.delaiQrMs / 1000);
  return `
    <div class="c g16 mt8">
      <span class="seal alerte">${icone('qr', 'z44')}</span>
      <div class="c g8">
        ${titre('QR code non lu')}
        <p class="s">Le QR code de test n’a pas été lu en ${secondes} secondes. Vérifiez qu’il est bien éclairé et net à l’écran, tenez le téléphone à 20 cm environ, puis réessayez.</p>
      </div>
    </div>
    <div class="c g8 mta">
      <button class="btn" type="button" data-action="camera">${icone('rejouer')}Réessayer</button>
      <button class="lnk" type="button" data-action="qr-echec">Continuer sans réussir</button>
    </div>`;
}

export function modeleIphone(etat) {
  const choix = MODELES_IOS15.map((m) => `
      <button class="li li-choix" type="button" role="radio" aria-checked="${etat.modeleIos === m.id}" data-action="choisir-modele" data-modele="${m.id}">
        <span class="radio"></span><span class="grow"><b>${m.libelle}</b>${m.detail ? `<span>${m.detail}</span>` : ''}</span>
      </button>`).join('');
  return `
    ${barre('Quel est votre iPhone ?')}
    <p class="s">Sous iOS 15, certains anciens iPhone ne lisent pas les stickers. Vous trouverez le modèle dans <b>Réglages › Général › Informations › Nom du modèle</b>.</p>
    <div class="card" role="radiogroup" aria-label="Modèle d’iPhone">${choix}</div>
    <button class="btn mta" type="button" data-action="valider-modele"${etat.modeleIos ? '' : ' disabled'}>Continuer</button>`;
}

export function sonEtVibration(etat) {
  const ios = etat.systeme.plateforme === 'ios';
  const question = (libelle, cle) => `
    <div class="c g8">
      <b class="d3">${libelle}</b>
      <div class="r">
        <button class="btn o choix" type="button" data-action="repondre" data-cle="${cle}" data-valeur="oui" aria-pressed="${etat[cle] === true}">Oui</button>
        <button class="btn o choix" type="button" data-action="repondre" data-cle="${cle}" data-valeur="non" aria-pressed="${etat[cle] === false}">Non</button>
      </div>
    </div>`;
  const pret = etat.son !== null && (ios || !etat.vibrationPossible || etat.vibration !== null);
  return `
    ${barre(ios ? 'Son' : 'Son et vibration')}
    <div class="c ctr g12">
      <span class="seal doux">${icone('son', 'z44')}</span>
      <p class="s">${ios || !etat.vibrationPossible ? 'Le téléphone vient de jouer le son « entrée validée ».' : 'Le téléphone vient de jouer le son « entrée validée » et de vibrer.'}</p>
    </div>
    ${question('Avez-vous entendu le son ?', 'son')}
    ${!ios && etat.vibrationPossible ? question('Avez-vous senti la vibration ?', 'vibration') : ''}
    <button class="lnk" type="button" data-action="rejouer">Rejouer</button>
    <button class="btn mta" type="button" data-action="verdict"${pret ? '' : ' disabled'}>Voir le résultat</button>`;
}
