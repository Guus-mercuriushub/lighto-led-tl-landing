#!/usr/bin/env bash
# Haalt productfoto's van gloeilampgoedkoop.nl en de AI-beelden op en knipt de AI-clip in een WebP-framereeks.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets/img assets/frames tmp
for key in $(jq -r '.images | keys[]' scripts/assets.json); do
  url=$(jq -r ".images[\"$key\"]" scripts/assets.json)
  curl -fsSL -A "Mozilla/5.0" -o "tmp/$key" "$url"
  if jq -e --arg k "$key" '.square | index($k)' scripts/assets.json >/dev/null; then
    # productfoto's: vierkant op wit, zoals in de shop
    convert "tmp/$key" -background white -alpha remove -alpha off -resize 1000x1000 -gravity center -extent 1000x1000 "tmp/$key.png"
  else
    convert "tmp/$key" -resize '1600x1600>' "tmp/$key.png"
  fi
  cwebp -quiet -q 80 "tmp/$key.png" -o "assets/img/$key.webp"
done
video=$(jq -r '.video // empty' scripts/assets.json)
if [ -n "$video" ]; then
  rm -f assets/frames/*.webp
  curl -fsSL -o tmp/clip.mp4 "$video"
  fps=$(jq -r '.fps // 24' scripts/assets.json)
  ffmpeg -loglevel error -i tmp/clip.mp4 -vf "fps=$fps,scale=1600:-2" -c:v libwebp -quality 74 assets/frames/f_%04d.webp
  ls assets/frames/*.webp | wc -l | tr -d ' ' > assets/frames/count.txt
fi
identify assets/img/*.webp || true
du -sh assets/* || true
rm -rf tmp
