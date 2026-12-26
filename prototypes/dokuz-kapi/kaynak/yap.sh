#!/bin/bash
# Oyunu tek dosyaya paketler: bash yap.sh <three ve esbuild kurulu klasör>
set -e; K="$(cd "$(dirname "$0")" && pwd)"; NODE_PATH="$1/node_modules" "$1/node_modules/.bin/esbuild" "$K/ana.js" --bundle --minify --format=iife --target=es2021,safari15 --loader:.bin=binary --loader:.webp=dataurl --legal-comments=none --outfile="$K/../oyun.js" --log-level=warning; ls -la "$K/../oyun.js" | awk '{print $5}'
n=$(ls "$K"/../varlik*.js | wc -l); sed -i "s/Array.from({ length: [0-9]* }/Array.from({ length: $n }/" "$K/../sw.js"   # çevrimdışı listeye model dosyalarının sayısı
bash "$K/ozet.sh" "$K/.."
