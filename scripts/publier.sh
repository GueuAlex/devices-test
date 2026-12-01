#!/bin/sh
# Publication sur GitHub Pages : tests, puis branche gh-pages = contenu du dossier site/
set -e
cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain)" ]; then
  echo "Des modifications ne sont pas commitees : commitez avant de publier." >&2
  exit 1
fi

npm test
git subtree split --prefix site -b gh-pages
git push origin main gh-pages
echo "Publie : https://gueualex.github.io/devices-test/ (en ligne une minute plus tard environ)"
