# BANAGAR Voice — installation identity, signing and folder contract

## Immutable Android identity
- Voice test package: `ir.banagar.voice`. This is NOT the primary BANAGAR application.
- Preserve the package ID for all upgrades. Do not mix APKs with other application IDs.
- Increasing `versionCode` is necessary but NOT sufficient: the signing certificate must also match the installed APK.
- A GitHub Actions `assembleDebug` build uses an ephemeral debug signing certificate. **Debug APKs from different runs are not guaranteed to be upgrade-compatible.** Never ask users to delete the installed app without a verified backup.
- No repository workflow can extract the private signing key from an installed Android application.

## Stable signing secrets (repository Settings > Secrets and variables > Actions)
Configure all four protected secrets:
1. `BANAGAR_VOICE_KEYSTORE_B64`: base64-encoded keystore (do NOT commit the keystore or private key).
2. `BANAGAR_VOICE_STORE_PASSWORD`
3. `BANAGAR_VOICE_KEY_ALIAS`
4. `BANAGAR_VOICE_KEY_PASSWORD`

Create the keystore once in a secure environment, back it up in a secure location, and retain the SAME keystore/alias for future releases. Generating a new key does NOT fix upgrades of an APK signed by an older, unknown key. The keystore should be created/owned by the authorized maintainer, not generated afresh in CI.

## CI artifact folder contract
The workflow assembles and uploads:
- `dist/voice/debug/app-debug.apk` (TEST ONLY; signing key ephemeral).
- `dist/voice/release/app-release.apk` (only when all signing secrets are present).
- `dist/voice/metadata/build-manifest.json` containing schema version, commit, run, package ID, version metadata, APK byte size and SHA-256 digest.
- `dist/voice/metadata/release-signature.txt` (only for stable release, certificate diagnostics).

The output artifact names include the Actions run number; do not rely on the stale name `Banagar-16.2.10-Upload-Test`.

## Upgrade checklist
1. Backup user-owned content, exported model files, and settings **before** uninstalling anything. Android app-private storage is removed by uninstall.
2. Check installed package ID and signing certificate with Android tooling.
3. Compare it to the release APK signing certificate using `apksigner verify --print-certs`.
4. Only when certificates match, upgrade without uninstall. Otherwise do not attempt an in-place update or promise data preservation.
5. Verify microphone permission, Persian STT, TTS, model compatibility, and UI navigation on a real phone.
6. Do not claim independent offline Amir model execution unless a compatible inference runtime is integrated and actually tested.

## Connection boundaries
- GitHub repository access is public/read-only in the dashboard. Never embed personal access tokens or release signing secrets in HTML, JavaScript or APK.
- Android `BanagarTTS` bridge is restricted to the official BANAGAR Pages origin and reports capabilities honestly.
- An uploaded ZIP of an APK is **not** a voice model. Model storage does not equal inference or activation.
- The main BANAGAR app must retain its own original package identity, signing certificate, login data, and app-specific storage; this voice test app does not replace it.

## 17.4.7 integration candidate — no customer release yet
- Product version maps to native `17.4.7` / versionCode `17047`. Main Android identity remains `ir.banagar.voice`.
- QA has independent package `ir.banagar.voice.qa` and is strictly CI-only. It is not a migration or user install instruction; previous `ir.banagar.voice.test` builds are not the update target.
- Stable build must also have repository Actions variable `BANAGAR_VOICE_EXPECTED_CERT_SHA256` set to the SHA-256 certificate fingerprint **of the installed ir.banagar.voice APK**. CI verifies the original private key's public certificate before building and the APK certificate after building. Never generate a replacement key and assume it can upgrade an old APK.
- To obtain the certificate safely from a phone via a trusted computer: `adb shell pm path ir.banagar.voice`; pull the returned base APK privately, then run `apksigner verify --print-certs base.apk`. Share only the public certificate fingerprint, not the private key nor personal data. Do not uninstall; original private storage may otherwise be lost.
- Bundled Piper model and Sherpa runtime are pinned by upstream GitHub SHA-256; a failed check stops the build. Confirm model redistribution license before customer release.
- The internal speech path and Android TTS service share the bundled local engine. The UI loads the main application using the existing origin; browser PWA data and Native WebView data are separate Android stores and cannot be promised to synchronize automatically. No model or account data is deliberately erased.
- Imported model files continue to be staged as pending, not represented as a validated inference model. A local language model is distinct from the TTS voice and is not included in this work. Android OS STT may use network; complete offline duplex is not verified.
- System TTS covers requests via Android's TTS API, not calls, media, or other apps' private audio. Native UI, signed upgrade, actual Persian voice, microphone, system TTS selection and PWA-to-native migration remain device gates.
- CI artifacts are evidence for review only. Never publish a stable release until device tests and original-key compatibility are confirmed.
