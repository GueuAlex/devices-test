# Test du téléphone · IziAdmin

Page web qui vérifie en deux minutes si le téléphone d'un bénévole pourra contrôler les entrées avec IziAdmin le 13 décembre 2026. Elle est envoyée par lien WhatsApp ; le verdict revient à la coordination par un message WhatsApp prérempli. Rien n'est installé, rien n'est enregistré, aucun serveur.

Maquette validée : `iziadmin/docs/maquettes/test-compatibilite.html`.

**Android :** un téléphone compatible voit d'abord l'écran « Installez l'application de test ». Il télécharge l'APK Test IziAdmin (dépôt GueuAlex/izi-test, lien `lienAndroid` de `site/js/config.js`, toujours la dernière release). Le lien « Je ne peux pas installer l'application » lance le test dans la page, sans l'étape des stickers. Choix du premier écran : `site/js/premier-ecran.js`.

## Ce que la page teste

| Test | Android (Chrome) | iPhone |
|---|---|---|
| Système | Android 8 ou plus (Client Hints) | iOS 15.5 ou plus |
| Caméra arrière | ouverture, résolution, lampe | ouverture, résolution |
| Lecture d'un QR code | décodeur de Chrome | jsQR (`site/vendor/`) |
| Lecture des stickers | lecteur de Chrome, sans sticker | déduite d'iOS ; question du modèle sous iOS 15 |
| Son et vibration | son « entrée validée » + vibration, confirmés par le bénévole | son seulement |

Verdict : rouge (système, caméra ou QR), ambre (« QR seulement » ou « À vérifier sur place »), vert sinon. Règles dans `site/js/verdict.js`.

**Confidentialité :** les textes visibles disent « stickers », jamais le nom de la technologie. Le code, lisible par tout visiteur, appelle l'interface de Chrome qui porte ce nom, et la fenêtre d'autorisation de Chrome le nomme aussi (choix validé le 1er décembre 2026).

## Arborescence

```
site/            page publiée (seul dossier servi, via la branche gh-pages)
  index.html     le test
  qr.html        le QR code de test en grand, pour un second écran
  confidentialite.html  politique de confidentialité d'IziAdmin, IziTools et Test IziAdmin (générée)
  js/config.js   réglages : numéro WhatsApp, lien iPhone, délais
  js/tests/      système, caméra, QR, stickers, son et vibration
  js/ui/         écrans et icônes
  js/verdict.js  règles du verdict
  js/message.js  message WhatsApp
tests/           tests unitaires (node --test)
scripts/         publier.sh : publication sur GitHub Pages
```

## Avant la mise en ligne

Dans `site/js/config.js` :

- `whatsapp` : numéro de coordination, chiffres seuls au format international. Vide, WhatsApp laisse choisir la discussion.
- `lienAndroid` : APK de l'application de test. Vide, les Android font le test dans la page.
- `lienIphone` : lien TestFlight ou App Store d'IziAdmin. Vide, pas de bouton.

## Commandes

```bash
npm test                                         # tests unitaires
cd site && python3 -m http.server 8766           # essai local (http://127.0.0.1:8766)
./scripts/publier.sh                             # publication
```

La caméra exige HTTPS sur téléphone : l'essai réel se fait sur la page publiée.

## Publication

Page en ligne : **https://gueualex.github.io/devices-test/** (QR de test : `qr.html`).

GitHub Pages sert la branche `gh-pages`, qui ne contient que le dossier `site/`. Pour publier une modification, une fois commitée :

```bash
./scripts/publier.sh
```

Le script lance les tests, recalcule `gh-pages` depuis `site/` et pousse `main` et `gh-pages`. Pas de GitHub Actions : le compte GitHub bloque les workflows (problème de facturation au 1er décembre 2026), alors que la publication par branche fonctionne.

## Licences

- Polices : SIL Open Font License 1.1 (Bricolage Grotesque, Hanken Grotesk, JetBrains Mono).
- jsQR 1.4.0 : Apache-2.0 (`site/vendor/jsQR.LICENSE`).
- QR code de test généré avec `qrcode` 1.5.4 (MIT) ; contenu : `IZIADMIN-TEST-TELEPHONE-2026`.

## Politique de confidentialité

En ligne : https://gueualex.github.io/devices-test/confidentialite.html (URL donnée à Google Play et à l'App Store).

La source est `iziadmin/docs/specs/politique-confidentialite.md`. Après une modification :

```bash
python3 scripts/generer-politique.py ../iziadmin/docs/specs/politique-confidentialite.md --autonome ../iziadmin/docs/specs/politique-confidentialite.html
./scripts/publier.sh
```

`--autonome` écrit aussi un fichier HTML unique (styles et polices intégrés, aucune ressource externe), destiné au site izibillet.com.
