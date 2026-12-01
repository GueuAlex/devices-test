// Lignes de la liste des tests : etat de chaque test, a partir de l'etat du parcours
import { CONFIG } from '../config.js';
import { libelleSysteme } from '../tests/systeme.js';
import { formaterDuree } from '../message.js';

// Prochaine action attendue du benevole
export function prochaineEtape(etat) {
  if (!etat.cameraFaite) return 'camera';
  if (!etat.qrFait) return 'qr';
  if (etat.stickers === null || etat.stickers === 'question') return 'stickers';
  if (!etat.retoursFaits) return 'retours';
  return 'fin';
}

/* Chaque ligne : { icone, titre, detail, statut: 'ok' | 'warn' | 'err' | 'cours' | 'attente', puce } */
export function lignesEtapes(etat) {
  const suivante = prochaineEtape(etat);
  const { systeme } = etat;
  const ios = systeme.plateforme === 'ios';

  return [
    {
      icone: 'telephone',
      titre: 'Système',
      detail: [libelleSysteme(systeme), systeme.modele].filter(Boolean).join(' · '),
      ...(systeme.compatible ? statut('ok') : statut('err', 'Trop ancien')),
    },
    {
      icone: 'globe',
      titre: 'Navigateur',
      detail: systeme.navigateur,
      ...(!ios && !etat.lecteurStickers ? statut('warn', 'Limité') : statut('ok')),
    },
    ligneCamera(etat, suivante),
    ligneQr(etat, suivante),
    ligneStickers(etat, suivante),
    ligneRetours(etat, suivante, ios),
  ];
}

const PUCES_PAR_DEFAUT = { ok: 'OK', cours: 'En cours' };

function statut(nom, puce) {
  return { statut: nom, puce: puce ?? PUCES_PAR_DEFAUT[nom] ?? '' };
}

function enAttente(detail) {
  return { detail, statut: 'attente', puce: '' };
}

function ligneCamera(etat, suivante) {
  const base = { icone: 'camera', titre: 'Caméra arrière' };
  if (!etat.cameraFaite) {
    return { ...base, ...(suivante === 'camera' ? { detail: 'En attente de votre accord', ...statut('cours') } : enAttente('Pour lire les QR codes')) };
  }
  const { camera } = etat;
  if (camera.etat === 'ok') {
    const detail = [camera.resolution, camera.lampe ? 'lampe' : ''].filter(Boolean).join(' · ') || 'Disponible';
    return { ...base, detail, ...statut('ok') };
  }
  if (camera.etat === 'absente') return { ...base, detail: 'Aucune caméra arrière', ...statut('err', 'Non') };
  if (camera.etat === 'refusee') return { ...base, detail: 'Accès refusé', ...statut('err', 'Non') };
  return { ...base, detail: 'Caméra inutilisable', ...statut('err', 'Non') };
}

function ligneQr(etat, suivante) {
  const base = { icone: 'qr', titre: 'Lecture d’un QR code' };
  if (!etat.qrFait) {
    return { ...base, ...(suivante === 'qr' ? { detail: 'Visez le QR code de test', ...statut('cours') } : enAttente('Avec le QR code de test')) };
  }
  const { qr } = etat;
  if (qr.etat === 'lu') return { ...base, detail: `Lu en ${formaterDuree(qr.ms)}`, ...statut('ok') };
  if (qr.etat === 'echec') return { ...base, detail: `Non lu en ${Math.round(CONFIG.delaiQrMs / 1000)} s`, ...statut('err', 'Non') };
  if (etat.camera.etat !== 'ok') return { ...base, detail: 'Sans caméra', ...statut('err', 'Non') };
  return { ...base, detail: 'Non testée, faute d’autre écran', ...statut('warn', 'Sur place') };
}

function ligneStickers(etat, suivante) {
  const base = { icone: 'sticker', titre: 'Lecture des stickers' };
  const { stickers, systeme } = etat;
  if (stickers === null || stickers === 'question') {
    return { ...base, ...(suivante === 'stickers' ? { detail: 'Pour les billets stickers', ...statut('cours') } : enAttente('Pour les billets stickers')) };
  }
  switch (stickers) {
    case 'ok': return { ...base, detail: 'Fonctionne sur ce téléphone', ...statut('ok') };
    case 'deduit_ok':
      return {
        ...base,
        detail: etat.modeleIos ? 'D’après le modèle de l’iPhone' : `iOS ${systeme.majeur} : iPhone 8 ou plus récent`,
        ...statut('ok'),
      };
    case 'coupe': return { ...base, detail: 'Possible, mais coupée sur ce téléphone', ...statut('warn', 'Sur place') };
    case 'absent': return { ...base, detail: 'Ce téléphone ne lit pas les stickers', ...statut('warn', 'Non') };
    case 'refuse': return { ...base, detail: 'Autorisation refusée', ...statut('warn', 'Sur place') };
    case 'inconnu': return { ...base, detail: 'Modèle à vérifier', ...statut('warn', 'Sur place') };
    default: return { ...base, detail: 'Non testée dans ce navigateur', ...statut('warn', 'Sur place') };
  }
}

function ligneRetours(etat, suivante, ios) {
  const base = { icone: 'son', titre: ios ? 'Son' : 'Son et vibration' };
  if (!etat.retoursFaits) {
    return { ...base, ...(suivante === 'retours' ? { detail: 'Retours du poste de contrôle', ...statut('cours') } : enAttente('Retours du poste de contrôle')) };
  }
  const parties = [`son ${etat.son ? '✓' : 'à monter'}`];
  if (!ios && etat.vibration !== null) parties.push(`vibration ${etat.vibration ? '✓' : '✗'}`);
  const tout = etat.son && (ios || etat.vibration !== false);
  const texte = parties.join(' · ');
  return { ...base, detail: texte.charAt(0).toUpperCase() + texte.slice(1), ...statut(tout ? 'ok' : 'warn', tout ? undefined : 'À noter') };
}

export function progression(etat) {
  const lignes = lignesEtapes(etat);
  const faites = lignes.filter((l) => l.statut !== 'attente' && l.statut !== 'cours').length;
  return { faites, total: lignes.length };
}
