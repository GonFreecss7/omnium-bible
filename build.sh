#!/bin/sh
# Junta en _site los archivos del sitio y marca la versión, para que la app instalada se actualice. Sirve en Vercel y en GitHub Pages.
set -e
V=$(printf %s "${VERCEL_GIT_COMMIT_SHA:-${GITHUB_SHA:-$(date +%s)}}" | cut -c1-12)
rm -rf _site && mkdir -p _site
cp -R index.html store.js manifest.webmanifest icons fonts txt _site/
sed "s/__VERSION__/$V/" sw.js > _site/sw.js
echo "Listo: versión $V"
