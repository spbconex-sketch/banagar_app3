#!/usr/bin/env bash
# QA-only Hadi replacement: retain the exact voice weights; do not bundle eSpeak or Sherpa.
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fL --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-fa_IR-amir-medium.tar.bz2 -o "$tmp/amir.tar.bz2"
printf '%s  %s\n' 46af65c1cdd86ec300db3998f2bf31a68d9e38da930c0655c1ff6f610e84f864 "$tmp/amir.tar.bz2" | sha256sum -c -
mkdir "$tmp/model"
python3 - "$tmp" <<'PY'
import pathlib,sys,tarfile
p=pathlib.Path(sys.argv[1])
with tarfile.open(p/"amir.tar.bz2","r:bz2") as a:
    a.extractall(p/"model",filter="data")
PY
d=android-voice/app/src/main/assets/amir
n=android-voice/app/src/main/assets/licenses
# Staging folders in CI checkout only. Refuse contaminated prior voice assets.
if [[ -d "$d/espeak-ng-data" || -f android-voice/app/libs/sherpa.aar ]]; then
  echo "Legacy runtime present; build in clean checkout" >&2; exit 1
fi
mkdir -p "$d" "$n"
mapfile -t models < <(find "$tmp/model" -type f -name '*.onnx')
mapfile -t tokens < <(find "$tmp/model" -type f -name tokens.txt)
[[ ${#models[@]} == 1 && ${#tokens[@]} == 1 ]]
cp "${models[0]}" "$d/model.onnx"
cp "${tokens[0]}" "$d/tokens.txt"
printf '%s  %s\n' ec6cf5d89067fcf72c410206d42b83ebaf95ee8219ecd169c85c6868a2ab977c "$d/model.onnx" ef3a7e4a8d1af0c9d4dc45aaae1a6242ebe24a7ed6f3d025a49eb29682784c6d "$d/tokens.txt" | sha256sum -c -
# G2P weights: original model mehdi-hf/persian-g2p-tiny, MIT model card.
# Android-compatible ONNX exports pinned to exact Git blob IDs from tiny-ava.
base=https://raw.githubusercontent.com/mallahyari/tiny-ava/188fd27c7df8a3672f06ccc172885916256b87e6/android-app/app/src/main/assets/models
get_blob(){
  curl -fL --retry 3 "$1" -o "$2"
  [[ "$(git hash-object "$2")" == "$3" ]] || { echo "Pinned Git object mismatch: $2" >&2; exit 1; }
}
get_blob "$base/g2p_encoder.onnx" "$d/g2p_encoder.onnx" 4552ee4941dd67ff3e4adb26e5c47787cd947b21
get_blob "$base/g2p_decoder.onnx" "$d/g2p_decoder.onnx" 29d7ef2f6c8ca944d9ad655625e1d194a3b757a2
get_blob https://raw.githubusercontent.com/microsoft/onnxruntime/v1.20.0/LICENSE "$n/onnxruntime-LICENSE.txt" 48bc6bb4996ac924359e8e28b9ae88970e5ed3fc
get_blob https://raw.githubusercontent.com/microsoft/onnxruntime/v1.20.0/ThirdPartyNotices.txt "$n/onnxruntime-ThirdPartyNotices.txt" 6a11f414361bdab073199488d946c69461d93f94
cp docs/hadi-voice-qa.md "$n/hadi-model-provenance.md"
test -s "$d/g2p_encoder.onnx" && test -s "$d/g2p_decoder.onnx"
