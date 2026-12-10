#!/bin/zsh
# Regenerates Assets/AppIcon.icns from render-icon.swift. The .icns is committed, so this
# only needs to run when the icon design changes.
set -euo pipefail
cd "$(dirname "$0")/.."

WORK=$(mktemp -d)
ICONSET="$WORK/AppIcon.iconset"
mkdir -p "$ICONSET" Assets
swift icon/render-icon.swift "$WORK/icon-1024.png"

for size in 16 32 128 256 512; do
  sips -z $size $size "$WORK/icon-1024.png" --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
  double=$((size * 2))
  sips -z $double $double "$WORK/icon-1024.png" --out "$ICONSET/icon_${size}x${size}@2x.png" >/dev/null
done

iconutil -c icns "$ICONSET" -o Assets/AppIcon.icns
cp "$WORK/icon-1024.png" icon/preview.png
rm -rf "$WORK"
echo "Wrote Assets/AppIcon.icns"
