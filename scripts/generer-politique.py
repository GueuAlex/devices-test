#!/usr/bin/env python3
# Genere site/confidentialite.html a partir du Markdown de la politique de confidentialite.
# Usage : python3 scripts/generer-politique.py ../iziadmin/docs/specs/politique-confidentialite.md [--autonome FICHIER]
# --autonome ecrit aussi un fichier HTML unique (styles et polices integres), a deposer sur un autre site.
# Markdown simple seulement : titres #, ##, ###, listes -, paragraphes, **gras**, *italique*.
import base64
import html
import re
import sys
from pathlib import Path

GABARIT = """<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#F2EFEE">
  <title>{titre}</title>
  <link rel="icon" href="assets/icone.png">
  <link rel="stylesheet" href="css/theme.css">
  <link rel="stylesheet" href="css/composants.css">
  <link rel="stylesheet" href="css/document.css">
</head>
<body>
  <!-- Page generee par scripts/generer-politique.py : modifier le Markdown, pas ce fichier -->
  <main class="doc">
{corps}
  </main>
</body>
</html>
"""


# Polices de la charte utilisees par la page
POLICES = [
    ('Bricolage Grotesque', 700, 'BricolageGrotesque-Bold.ttf'),
    ('Bricolage Grotesque', 800, 'BricolageGrotesque-ExtraBold.ttf'),
    ('Hanken Grotesk', 400, 'HankenGrotesk-Regular.ttf'),
    ('Hanken Grotesk', 600, 'HankenGrotesk-SemiBold.ttf'),
    ('Hanken Grotesk', 700, 'HankenGrotesk-Bold.ttf'),
]

# Base de composants.css utile aux pages de texte
BASE = """* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-text-size-adjust: 100%; }
body { min-height: 100dvh; background: var(--bg); color: var(--text); font: 400 15px/1.42 var(--f-texte); -webkit-font-smoothing: antialiased; }
.d1 { font: 800 32px/1.04 var(--f-titre); letter-spacing: -.03em; text-wrap: balance; }"""


def page_autonome(site, titre, corps):
    # Tokens du theme sans les @font-face (remplaces par les polices integrees)
    theme = (site / 'css' / 'theme.css').read_text(encoding='utf-8')
    theme = '\n'.join(l for l in theme.splitlines() if not l.startswith('@font-face'))
    polices = '\n'.join(
        f"@font-face {{ font-family: '{famille}'; font-weight: {poids}; font-display: swap; "
        f"src: url(data:font/ttf;base64,{base64.b64encode((site / 'fonts' / fichier).read_bytes()).decode()}) format('truetype'); }}"
        for famille, poids, fichier in POLICES)
    document = (site / 'css' / 'document.css').read_text(encoding='utf-8')
    return f"""<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#F2EFEE">
  <title>{titre}</title>
  <!-- Fichier autonome genere par scripts/generer-politique.py (depot iziadmin-test-telephone) : styles et polices integres -->
  <style>
{polices}
{theme}
{BASE}
{document}
  </style>
</head>
<body>
  <main class="doc">
{corps}
  </main>
</body>
</html>
"""


def en_ligne(texte):
    # Apostrophes typographiques, comme dans le reste du site
    texte = html.escape(texte.replace("'", "’"), quote=False)
    texte = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", texte)
    texte = re.sub(r"\*(.+?)\*", r"<i>\1</i>", texte)
    return re.sub(r"([\w.+-]+@[\w-]+\.[\w.]+)", r'<a href="mailto:\1">\1</a>', texte)


def convertir(markdown):
    lignes, titre, liste = [], "", False
    for brute in markdown.splitlines():
        ligne = brute.strip()
        if liste and not ligne.startswith("- "):
            lignes.append("    </ul>")
            liste = False
        if not ligne:
            continue
        if ligne.startswith("# "):
            titre = ligne[2:].strip()
            lignes.append(f'    <h1 class="d1">{en_ligne(titre)}</h1>')
        elif ligne.startswith("### "):
            lignes.append(f"    <h3>{en_ligne(ligne[4:])}</h3>")
        elif ligne.startswith("## "):
            lignes.append(f"    <h2>{en_ligne(ligne[3:])}</h2>")
        elif ligne.startswith("- "):
            if not liste:
                lignes.append("    <ul>")
                liste = True
            lignes.append(f"      <li>{en_ligne(ligne[2:])}</li>")
        elif ligne.startswith("*") and ligne.endswith("*") and not ligne.startswith("**"):
            lignes.append(f'    <p class="date">{en_ligne(ligne[1:-1])}</p>')
        else:
            lignes.append(f"    <p>{en_ligne(ligne)}</p>")
    if liste:
        lignes.append("    </ul>")
    return titre, "\n".join(lignes)


if __name__ == "__main__":
    source = Path(sys.argv[1])
    titre, corps = convertir(source.read_text(encoding="utf-8"))
    titre_page = html.escape(titre.replace(" · ", " – "))
    site = Path(__file__).resolve().parent.parent / "site"
    cible = site / "confidentialite.html"
    cible.write_text(GABARIT.format(titre=titre_page, corps=corps), encoding="utf-8")
    print(f"Ecrit : {cible}")
    if "--autonome" in sys.argv:
        autonome = Path(sys.argv[sys.argv.index("--autonome") + 1])
        autonome.write_text(page_autonome(site, titre_page, corps), encoding="utf-8")
        print(f"Ecrit : {autonome}")
