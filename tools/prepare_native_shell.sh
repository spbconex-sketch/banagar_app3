#!/usr/bin/env bash
set -euo pipefail
python3 tools/amir_release_gate.py
python3 tools/stage_shared_web.py android
cmp index.html android-voice/app/src/main/assets/web/index.html
