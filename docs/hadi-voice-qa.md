# Hadi voice runtime migration — QA only (18.2.6 baseline)

Goal: keep the exact versioned Persian Amir/Hadi voice weights, change the text-to-phoneme path and inference runtime, and never touch prior business data or app signing keys. The old model files in device-private storage are not deleted.

- Model: original 22,050 Hz Persian Piper amir medium, from Sherpa model archive SHA-256 `46af65c1cdd86ec300db3998f2bf31a68d9e38da930c0655c1ff6f610e84f864`. Only the weights and tokens are copied. Source: https://huggingface.co/rhasspy/piper-voices/blob/7a6c333ec560f0e688371adc2fbb7bbe105028c6/fa/fa_IR/amir/medium/MODEL_CARD (historical model card CC0 dataset; voice repository MIT). No espeak data is copied.
- Persian G2P: https://huggingface.co/mehdi-hf/persian-g2p-tiny (MIT model card), Android ONNX conversions pinned to tiny-ava commit 188fd27c7df8a3672f06ccc172885916256b87e6: https://github.com/mallahyari/tiny-ava . Model provenance and attribution must accompany any released distribution.
- Runtime: https://github.com/microsoft/onnxruntime/tree/v1.20.0 (MIT, bundled third-party notices must be retained).
- The QA implementation is original integration code. No Sherpa AAR, no piper-phonemize library, and no eSpeak runtime/data should be present in the new APK. Review exact binary dependencies and model terms before public distribution.
- Explicit limitation: G2P uses a different phonemization pipeline from eSpeak. The sample timbre weights are unchanged, but pronunciations, timing and stress may differ. The candidate speaks Persian. Number reading is currently digit-by-digit; test natural business figures, names, mixed-language input and long sentences before promotion.
- Device test: first use a synthetic backup in the .qa package, verify playback/in-app and Android service, silence and stop, then compare speech samples, check certificate and migrate without uninstall. Public release draft stays untouched pending successful QA, exact artifact review and versioning.
