# BANAGAR 17.1 — Piper

Experimental branch; not a release.

Model: vits-piper-fa_IR-amir-medium from Sherpa ONNX tts-models releases. Import model locally; do not redistribute until license reviewed.

Integration: preserve existing Android application ID and web storage. Add Sherpa ONNX native runtime, validate model and tokens and eSpeak data, run synthesis off UI thread, play PCM via AudioTrack. Keep existing TTS as explicit fallback. Do not label speech recognition or LLM as offline merely because TTS is offline.

Acceptance gates: build APK, verify signing compatibility, test Persian synthesis in airplane mode, stop/restart playback, verify no crash and preserve login and existing data. Publish only after gates pass.
