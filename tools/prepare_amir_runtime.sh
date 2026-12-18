#!/usr/bin/env bash
# Exact release assets and digests from the upstream GitHub Release API.
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fL --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/v1.12.14/sherpa-onnx-1.12.14.aar -o "$tmp/sherpa.aar"
curl -fL --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-fa_IR-amir-medium.tar.bz2 -o "$tmp/amir.tar.bz2"
printf '%s  %s\n' 5a629a899888cb2760e245d9d5340858b15591aee7fa13644cf57199ff2829b9 "$tmp/sherpa.aar" 46af65c1cdd86ec300db3998f2bf31a68d9e38da930c0655c1ff6f610e84f864 "$tmp/amir.tar.bz2" | sha256sum -c -
mkdir "$tmp/model"
# Python 3.12+ data filter rejects traversal, unsafe links, devices.
python3 - "$tmp" <<'PY'
import pathlib,sys,tarfile
p=pathlib.Path(sys.argv[1])
with tarfile.open(p/"amir.tar.bz2","r:bz2") as a:
    a.extractall(p/"model",filter="data")
PY
d=android-voice/app/src/main/assets/amir
mkdir -p android-voice/app/libs "$d"
cp "$tmp/sherpa.aar" android-voice/app/libs/sherpa.aar
mapfile -t models < <(find "$tmp/model" -type f -name '*.onnx')
mapfile -t tokens < <(find "$tmp/model" -type f -name tokens.txt)
mapfile -t espeak < <(find "$tmp/model" -type d -name espeak-ng-data)
[[ ${#models[@]} == 1 && ${#tokens[@]} == 1 && ${#espeak[@]} == 1 ]] || { echo "Pinned archive incomplete or ambiguous; no unverified fallback"; exit 1; }
cp "${models[0]}" "$d/model.onnx"
cp "${tokens[0]}" "$d/tokens.txt"
cp -r "${espeak[0]}" "$d/"
test -s "$d/espeak-ng-data/phondata"
