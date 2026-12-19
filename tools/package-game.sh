#!/usr/bin/env bash
# Collects what players download: the page, the code and the small pictures and sounds in web/.
# The originals in art/ and assets/ stay behind. Run tools/shrink.cjs first if any of them changed.
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:-dist}
mkdir "$out"
git ls-files -z -- scroll.html src web |
while IFS= read -r -d '' path; do
  mkdir -p "$out/$(dirname "$path")"
  cp "$path" "$out/$path"
done
cp "$out/scroll.html" "$out/index.html"
for path in src/scroll.js src/game.css web/art/rooms/cellar.avif web/audio/capture0.mp3; do
  test -s "$out/$path"
done
