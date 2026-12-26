#!/bin/bash
# PROTOTYPE - NOT FOR PRODUCTION
# Oyuncuya giden dosyaları sitedeki dokuz-kapi/ klasörüne kopyalar (kaynak kodu ve kanıtlar gitmez): bash yayinla.sh
set -e; O="$(cd "$(dirname "$0")/.." && pwd)"; H="$O/../../dokuz-kapi"; bash "$O/../../.claude/scripts/one-shot-share.sh" "$O" >/dev/null; D="$O/dist"
rm -rf "$D/vendor" "$D/assets"; mv "$D/kaynak/ses/KAYNAKLAR.tsv" "$D/kayitlar.tsv"; rm -rf "$D/kaynak"; mkdir -p "$D/kaynak/ses"; mv "$D/kayitlar.tsv" "$D/kaynak/ses/KAYNAKLAR.tsv"
bash "$O/kaynak/ozet.sh" "$D" >/dev/null; rm -rf "$H"; mv "$D" "$H"; find "$H" -type f | wc -l; du -sh "$H" | cut -f1
