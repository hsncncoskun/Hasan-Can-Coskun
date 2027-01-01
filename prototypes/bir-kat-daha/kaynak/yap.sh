#!/bin/bash
# PROTOTYPE - NOT FOR PRODUCTION
# Oyunu tek dosyaya paketler: bash yap.sh <three ve esbuild kurulu klasör>
set -e; K="$(cd "$(dirname "$0")" && pwd)"; NODE_PATH="$1/node_modules" "$1/node_modules/.bin/esbuild" "$K/ana.js" --bundle --minify --format=iife --target=es2021,safari15 --loader:.bin=binary --loader:.z=binary --legal-comments=none --outfile="$K/../oyun.js" --log-level=warning
KI=$(cut -f2 "$K/ses/KAYNAKLAR.tsv" | tail -n +3 | sort -fu | paste -sd, | sed 's/,/, /g'); python3 - "$K/../oyun.js" "$KI" <<'P'
import sys; p, k = sys.argv[1:]; s = open(p, encoding='utf8').read(); assert '@KISILER@' in s; open(p, 'w', encoding='utf8').write(s.replace('@KISILER@', k))
P
ls -la "$K/../oyun.js" | awk '{print $5}'
