#!/usr/bin/env python3
# Genere site/confidentialite.html a partir du Markdown de la politique de confidentialite.
# Usage : python3 scripts/generer-politique.py ../iziadmin/docs/specs/politique-confidentialite.md
# Markdown simple seulement : titres #, ##, ###, listes -, paragraphes, **gras**, *italique*.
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
    cible = Path(__file__).resolve().parent.parent / "site" / "confidentialite.html"
    cible.write_text(GABARIT.format(titre=html.escape(titre.replace(" · ", " – ")), corps=corps), encoding="utf-8")
    print(f"Ecrit : {cible}")
