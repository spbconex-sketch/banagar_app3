#!/usr/bin/env python3
"""BANAGAR Amir: static release-gate inspection. Stdlib only; no secrets/network."""
from __future__ import annotations
import argparse
import hashlib
import json
import re
from pathlib import Path
from datetime import datetime, timezone

def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except OSError:
        return ""

def scan(root: Path) -> dict:
    src = root / "android-voice/app/src/main"
    manifest = read(src / "AndroidManifest.xml")
    service = read(src / "java/ir/banagar/voice/AmirSystemTtsService.java")
    main = read(src / "java/ir/banagar/voice/MainActivity.java")
    importer = read(src / "java/ir/banagar/voice/PiperModelFiles.java")
    gradle = read(root / "android-voice/app/build.gradle")
    workflow = read(root / ".github/workflows/android-voice.yml")
    memory = read(root / "docs/amir-memory.md")
    try:
        web_version = json.loads(read(root / "version.json")).get("version")
    except (ValueError, TypeError):
        web_version = None
    match = re.search(r"versionName\s+['\"]([^'\"]+)", gradle)
    android_version = match.group(1) if match else None
    idmatch = re.search(r"applicationId\s+['\"]([^'\"]+)", gradle)
    package_id = idmatch.group(1) if idmatch else None
    checks = [
        ("system_service_declared", 'android.intent.action.TTS_SERVICE' in manifest and "AmirSystemTtsService" in manifest),
        ("native_synthesis_implemented", "onSynthesizeText" in service and "OfflineTts" in service),
        ("piper_runtime_called", "prepareAmir()" in main and ".generate(" in main),
        ("bridge_present", "BanagarTTS" in main),
        ("model_import_safety_limits", all(t in importer for t in ("getCanonicalPath", "MAX_BYTES", "MAX_ENTRIES", "ZipInputStream"))),
        ("android_test_build_workflow", "assembleDebug" in workflow and "upload-artifact" in workflow),
        ("local_memory_warning", "not encrypted" in memory.lower() or "not encrypted at rest" in memory.lower()),
    ]
    warnings = []
    if not web_version or not android_version:
        warnings.append("At least one component version is missing")
    if android_version and web_version and not android_version.startswith(web_version):
        warnings.append("Android and web versions differ: publish an explicit component-version map")
    if package_id and package_id.endswith(".test"):
        warnings.append("Isolated test package ID: this APK does not upgrade the production app")
    if "RecognizerIntent" in main:
        warnings.append("RecognizerIntent exists: offline STT is not independently verified")
    if "https://spbconex-sketch.github.io" in main:
        warnings.append("Remote WebView UI: complete offline operation not proven")
    if "curl -fL" in workflow and not re.search(r"(sha256sum|shasum\s+-a\s+256)", workflow):
        warnings.append("Downloaded runtime/model are not checksum-verified in workflow")
    if "actions/attest" not in workflow:
        warnings.append("No provenance attestation action found")
    if "id 'com.android.application'" in gradle and "assembleDebug" in workflow:
        warnings.append("Debug APK build is not a production-signed release")
    if "android.permission.RECORD_AUDIO" not in manifest:
        warnings.append("No in-app microphone permission declared; STT currently uses external recognition intent")
    results = [{"gate": key, "status": "pass" if ok else "fail"} for key, ok in checks]
    return {
        "schema_version": 1,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "kind": "static-source-audit",
        "warning": "Not a device test, penetration test or approval for production.",
        "versions": {"web": web_version, "android": android_version, "android_package": package_id},
        "checks": results,
        "warnings": warnings,
        "overall": "static-pass-with-unverified-device-gates" if all(ok for _, ok in checks) else "static-fail",
        "device_gates": {key: "not_verified" for key in ["offline_tts", "system_tts", "persian_stt", "data_preservation", "role_authorization", "restore_and_rollback"]},
    }

def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    p.add_argument("--output", type=Path, help="Optional JSON report path")
    args = p.parse_args()
    result = scan(args.root)
    out = json.dumps(result, indent=2, ensure_ascii=False) + "\n"
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(out, encoding="utf-8")
    else:
        print(out, end="")
    return 0 if result["overall"].startswith("static-pass") else 1

if __name__ == "__main__":
    raise SystemExit(main())
