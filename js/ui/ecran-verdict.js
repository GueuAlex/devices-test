// Ecran du verdict : couleur pleine, raison, detail et envoi du resultat par WhatsApp
import { CONFIG } from '../config.js';
import { NIVEAU } from '../verdict.js';
import { formaterDuree } from '../message.js';
import { libelleSysteme } from '../tests/systeme.js';
import { icone } from './icones.js';
import { echapper } from './html.js';

export const CLASSE_FOND = Object.freeze({ [NIVEAU.VERT]: 'ok', [NIVEAU.AMBRE]: 'warn', [NIVEAU.ROUGE]: 'err' });

export function ecranVerdict({ verdict, resultats, reference, lien }) {
  const { systeme } = resultats;
  const ios = systeme.plateforme === 'ios';
  const sceau = verdict.niveau === NIVEAU.VERT ? 'check'
    : verdict.niveau === NIVEAU.ROUGE ? 'x'
      : resultats.stickers === 'absent' ? 'qr' : 'alerte';

  const detail = verdict.niveau === NIVEAU.ROUGE ? '' : `
    <div class="card">
      <div class="li"><div class="grow"><b>Caméra et QR code</b></div><span class="s">${texteQr(resultats.qr)}</span></div>
      <div class="li"><div class="grow"><b>Lecture des stickers</b></div><span class="s">${texteStickers(resultats.stickers)}</span></div>
      <div class="li"><div class="grow"><b>${ios ? 'Son' : 'Son et vibration'}</b></div><span class="s">${texteRetours(resultats, ios)}</span></div>
    </div>`;

  const conseils = verdict.conseils.length
    ? `<ul class="conseils">${verdict.conseils.map((c) => `<li class="bn voile">${icone('info')}<div>${c}</div></li>`).join('')}</ul>`
    : '';

  const installer = ios && CONFIG.lienIphone && verdict.niveau !== NIVEAU.ROUGE
    ? `<a class="btn o" href="${echapper(CONFIG.lienIphone)}" target="_blank" rel="noopener">Installer IziAdmin</a>`
    : '';

  const appareil = [systeme.modele, libelleSysteme(systeme), `réf. ${reference}`].filter(Boolean).join(' · ');

  return `
    <div class="c g16 mt8">
      <span class="seal">${icone(sceau, 'z44')}</span>
      <div class="c g8">
        <h1 class="vd" tabindex="-1">${verdict.titre}</h1>
        <p class="s">${verdict.phrase}</p>
      </div>
    </div>
    ${detail}
    ${conseils}
    <div class="c g8 mta">
      ${installer}
      <a class="btn inv" href="${echapper(lien)}" target="_blank" rel="noopener">${icone('envoyer')}Envoyer mon résultat</a>
      <p class="xs ctr">${echapper(appareil)}</p>
      <button class="lnk" type="button" data-action="recommencer">Refaire le test</button>
    </div>`;
}

function texteQr(qr) {
  if (qr.etat === 'lu') return `lu en ${formaterDuree(qr.ms)}`;
  if (qr.etat === 'echec') return 'non lu';
  return 'à vérifier sur place';
}

function texteStickers(stickers) {
  return {
    ok: 'OK',
    deduit_ok: 'OK',
    coupe: 'à activer sur place',
    absent: 'impossible',
  }[stickers] || 'à vérifier sur place';
}

function texteRetours({ son, vibration }, ios) {
  if (son === false) return 'son à monter';
  if (!ios && vibration === false) return 'pas de vibration';
  return 'OK';
}
