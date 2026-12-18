#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:-dist}
mkdir "$out"
git ls-files -z -- scroll.html src art assets |
while IFS= read -r -d '' path; do
  case "$path" in
    art/previews/*) continue ;;
    scroll.html|*.css|*.js|*.png|*.mp3|*.wav)
      mkdir -p "$out/$(dirname "$path")"
      cp "$path" "$out/$path" ;;
  esac
done
cp "$out/scroll.html" "$out/index.html"
for path in src/scroll.js src/game.css art/rooms/cellar.png; do
  test -s "$out/$path"
done
