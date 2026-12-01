// Detection du systeme, du modele et du navigateur, sans rien demander au benevole
import { CONFIG } from '../config.js';

// Lecture asynchrone : les indices du navigateur (Client Hints) donnent la vraie version d'Android
export async function detecterSysteme(nav = globalThis.navigator) {
  let indices = null;
  try {
    if (nav.userAgentData?.getHighEntropyValues) {
      indices = await nav.userAgentData.getHighEntropyValues(['platformVersion', 'model']);
    }
  } catch {
    indices = null;
  }
  return lireSysteme(nav.userAgent || '', indices, nav.maxTouchPoints || 0);
}

// Partie pure, testee : ua = chaine User-Agent, indices = Client Hints (ou null)
export function lireSysteme(ua, indices, pointsTactiles = 0) {
  if (/iPhone|iPod/.test(ua)) return lireIos(ua);
  if (/Android/i.test(ua) || indices?.platform === 'Android') return lireAndroid(ua, indices);
  // Un iPad recent se presente comme un Mac : ce n'est pas un telephone de controle
  return { plateforme: 'autre', compatible: false, pointsTactiles, navigateur: nomNavigateur(ua, indices) };
}

function lireAndroid(ua, indices) {
  let majeur = null;
  let version = null;
  const versionIndice = indices?.platformVersion;
  if (versionIndice) {
    const [ma, mi] = versionIndice.split('.').map((n) => parseInt(n, 10));
    majeur = ma;
    version = mi ? `${ma}.${mi}` : `${ma}`;
  } else {
    const m = ua.match(/Android (\d+)(?:\.(\d+))?/);
    // Chrome reduit la chaine a « Android 10; K » : la version n'y est plus fiable
    const reduite = /Android 10; K[;)]/.test(ua);
    if (m && !reduite) {
      majeur = parseInt(m[1], 10);
      version = m[2] && m[2] !== '0' ? `${m[1]}.${m[2]}` : m[1];
    }
  }
  let modele = indices?.model || '';
  if (!modele) {
    const m = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/);
    if (m && m[1] !== 'K') modele = m[1].trim();
  }
  return {
    plateforme: 'android',
    majeur,
    version,
    modele,
    navigateur: nomNavigateur(ua, indices),
    // Version inconnue : on laisse passer, le jour J tranchera
    compatible: majeur === null || majeur >= CONFIG.androidMin,
  };
}

function lireIos(ua) {
  const os = ua.match(/OS (\d+)_(\d+)/);
  let majeur = os ? parseInt(os[1], 10) : null;
  let mineur = os ? parseInt(os[2], 10) : 0;
  // Safari 26 fige la version du systeme a 18.6 dans la chaine : sa propre version la remplace
  const safari = ua.match(/Version\/(\d+)\.(\d+)/);
  if (safari && parseInt(safari[1], 10) >= 26) {
    majeur = parseInt(safari[1], 10);
    mineur = parseInt(safari[2], 10);
  }
  const [minMa, minMi] = CONFIG.iosMin;
  return {
    plateforme: 'ios',
    majeur,
    mineur,
    version: majeur === null ? null : (mineur ? `${majeur}.${mineur}` : `${majeur}`),
    modele: 'iPhone',
    navigateur: nomNavigateur(ua, null),
    compatible: majeur === null || majeur > minMa || (majeur === minMa && mineur >= minMi),
  };
}

const MARQUES = [
  ['Google Chrome', 'Chrome'],
  ['Samsung Internet', 'Samsung Internet'],
  ['Microsoft Edge', 'Edge'],
  ['Opera', 'Opera'],
];

// Nom lisible du navigateur, avec sa version majeure quand elle est connue
export function nomNavigateur(ua, indices) {
  // getHighEntropyValues renvoie aussi les marques (brands)
  const marques = indices?.brands || [];
  for (const [marque, nom] of MARQUES) {
    const trouve = marques.find((b) => b.brand === marque);
    if (trouve) return `${nom} ${trouve.version}`;
  }
  const motifs = [
    [/CriOS\/(\d+)/, 'Chrome'],
    [/FxiOS\/(\d+)/, 'Firefox'],
    [/EdgiOS\/(\d+)/, 'Edge'],
    [/SamsungBrowser\/(\d+)/, 'Samsung Internet'],
    [/Firefox\/(\d+)/, 'Firefox'],
    [/EdgA\/(\d+)/, 'Edge'],
    [/OPR\/(\d+)/, 'Opera'],
    [/; wv\).*Chrome\/(\d+)/, 'Navigateur intégré'],
    [/Chrome\/(\d+)/, 'Chrome'],
    [/Version\/(\d+).*Safari/, 'Safari'],
  ];
  for (const [motif, nom] of motifs) {
    const m = ua.match(motif);
    if (m) return nom === 'Navigateur intégré' ? nom : `${nom} ${m[1]}`;
  }
  return 'Navigateur';
}

// Libelle court du systeme, pour l'ecran et le message
export function libelleSysteme(systeme) {
  if (systeme.plateforme === 'android') return systeme.version ? `Android ${systeme.version}` : 'Android';
  if (systeme.plateforme === 'ios') return systeme.version ? `iOS ${systeme.version}` : 'iOS';
  return 'Ordinateur ou tablette';
}
