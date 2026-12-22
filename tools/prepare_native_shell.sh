#!/usr/bin/env bash
set -euo pipefail
python3 tools/amir_release_gate.py
d=android-voice/app/src/main/assets/web
mkdir -p "$d"
# Root web assets only, never APKs, ZIPs, server files, or model weights.
find . -maxdepth 1 -type f \( -name '*.html' -o -name '*.js' -o -name '*.json' -o -name '*.png' -o -name '*.webp' -o -name '*.svg' \) -exec cp {} "$d/" \;
test -s "$d/index.html"
cmp index.html "$d/index.html"
