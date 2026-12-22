#!/usr/bin/env bash
# Usage: setup.sh WORKDIR [extra fontsource packages...]   Creates a work folder with the engine and its free libraries.
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"; W="${1:?work folder}"; shift || true
mkdir -p "$W/assets"; cp -r "$HERE/engine" "$W/"
cd "$W"; [ -f package.json ] || echo '{"private":true}' > package.json
npm i --silent gsap@3 @lobehub/fluent-emoji-3d@1 @fontsource/hind-siliguri@5 @fontsource/inter@5 "$@"
python3 - <<'P' || { pip install -q numpy pillow playwright 2>/dev/null || pip install -q --break-system-packages numpy pillow playwright; }
import numpy, PIL, playwright
P
command -v ffmpeg >/dev/null || echo "MISSING: ffmpeg"
python3 "$HERE/scripts/render.py" --find-chrome || { python3 -m playwright install chromium || echo "MISSING: Chrome or Chromium"; }
echo "ready: $W"
