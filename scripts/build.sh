#!/usr/bin/env bash
# Gera assets/styles.css (Tailwind) e copia React e fontes das dependências travadas em package-lock.json.
# Uso: npm ci && npm run build
set -euo pipefail
cd "$(dirname "$0")/.."

npx tailwindcss -c tailwind.config.js -i src/input.css -o assets/styles.css --minify

mkdir -p assets/vendor assets/fonts
cp node_modules/react/umd/react.production.min.js assets/vendor/
cp node_modules/react-dom/umd/react-dom.production.min.js assets/vendor/
for w in 400 500 600 700; do
  cp "node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff2" assets/fonts/
done
for f in 400-normal 600-normal 700-normal 400-italic 600-italic; do
  cp "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-${f}.woff2" assets/fonts/
done
echo "build ok"
