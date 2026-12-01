// Icones au trait du design system v2 (memes traces que les maquettes IziAdmin)
const P = (d) => `<path d="${d}"/>`;

const ICONES = {
  sticker: P('M6 8.32a7.43 7.43 0 0 1 0 7.36') + P('M9.46 6.21a11.76 11.76 0 0 1 0 11.58') + P('M12.91 4.1a15.91 15.91 0 0 1 .01 15.8') + P('M16.37 2a20.16 20.16 0 0 1 0 20'),
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>' + P('M14 14h3v3M21 14v.01M14 21h7v-4M17 21v.01'),
  camera: P('M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z') + '<circle cx="12" cy="13" r="3.5"/>',
  telephone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/>' + P('M11 18h2'),
  globe: '<circle cx="12" cy="12" r="10"/>' + P('M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20'),
  son: P('M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5zM16 9a5 5 0 0 1 0 6M19.4 18.4a9 9 0 0 0 0-12.8'),
  envoyer: P('M14.5 21.7a.5.5 0 0 0 .9 0L22 3.5a.5.5 0 0 0-.6-.6L3.3 9.5a.5.5 0 0 0 0 .9l7.6 3a2 2 0 0 1 1.1 1.1zM21.9 2.1 10.9 13.1'),
  lien: P('M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'),
  lampe: P('M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12zM6 6h12M12 12v.01'),
  check: P('M20 6 9 17l-5-5'),
  x: P('M18 6 6 18M6 6l12 12'),
  info: '<circle cx="12" cy="12" r="9.5"/>' + P('M12 16v-4M12 8h.01'),
  alerte: P('m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01'),
  rejouer: P('M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5'),
  telecharger: P('M12 15V3M7 10l5 5 5-5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'),
  gauche: P('m15 18-6-6 6-6'),
};

export function icone(nom, classe = '') {
  return `<svg class="ic${classe ? ` ${classe}` : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nom] || ''}</svg>`;
}
