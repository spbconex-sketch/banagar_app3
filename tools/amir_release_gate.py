#!/usr/bin/env python3
"""Static integration checks; this does not certify playback, data migration or signing."""
from pathlib import Path
import hashlib,json,re,sys,argparse
from xml.etree import ElementTree as ET

def scan(root):
    read=lambda p:(root/p).read_text(encoding="utf-8")
    v=json.loads(read("version.json"))
    gradle=read("android-voice/app/build.gradle")
    src="android-voice/app/src/main/"
    main=read(src+"java/ir/banagar/voice/MainActivity.java")
    service=read(src+"java/ir/banagar/voice/AmirSystemTtsService.java")
    engine=read(src+"java/ir/banagar/voice/AmirEngine.java")
    notifications=read(src+"java/ir/banagar/voice/BanagarNotifications.java")
    xml=ET.fromstring(read(src+"AndroidManifest.xml"))
    flow=read(".github/workflows/android-voice.yml")
    html=read("index.html")
    worker=read("sw.js")
    runtime=read("tools/prepare_amir_runtime.sh")
    ns="{http://schemas.android.com/apk/res/android}"
    checks={
        "web_version": "APP_VERSION='"+v["version"]+"'" in html and "VERSION='"+v["version"]+"'" in worker,
        "android_version": "versionName '"+v["version"]+"'" in gradle and "versionCode "+str(v["android"]["versionCode"]) in gradle,
        "new_unified_identity": "applicationId 'ir.banagar.automation'" in gradle and v["android"]["migrationRequired"] is True,
        "isolated_qa_identity": 'applicationIdSuffix ".qa"' in gradle,
        "stable_certificate_gate": all(x in flow for x in ("BANAGAR_APP_EXPECTED_CERT_SHA256","apksigner","does not match pinned automation certificate","release_approved")),
        "native_notification_permission": any(x.attrib.get(ns+"name")=="android.permission.POST_NOTIFICATIONS" for x in xml.findall("./uses-permission")),
        "private_reminder_receiver": any(x.attrib.get(ns+"name")==".BanagarReminderReceiver" and x.attrib.get(ns+"exported")=="false" for x in xml.findall("./application/receiver")),
        "local_notification_bridge": all(x in notifications for x in ("notificationStatus","notificationPermission","notificationTest","notificationPlan","setAndAllowWhileIdle")) and "notifications.handle" in main and "bnReminderTimes17417" in html,
        "system_tts_declared": any(x.attrib.get(ns+"name")==".AmirSystemTtsService" and x.attrib.get(ns+"exported")=="true" for x in xml.findall("./application/service")),
        "shared_synthesis": "AmirEngine.stream" in main and "AmirEngine.stream" in service and "engine.stream" in engine and "SegmentSink" in engine and "AudioTrack.WRITE_NON_BLOCKING" in main and "callback.audioAvailable" in service,
        "no_ui_thread_native_warmup": ("voiceWorker.execute" in main and main.index("voiceWorker.execute") < main.index("AmirEngine.stream") and "web.loadUrl(PAGE)" in main and "newSingleThreadExecutor()" in main),
        "main_page_bridge": '"/banagar_app3/index.html"' in main and 'function speakSharedAmir' in html and 'BanagarAmir.listen()' in html,
        "local_backup_route": "_local_migration" in main and "BanagarMigration.parse" in html and "stageBackup" in main,
        "exact_bundled_shell": "WebViewAssetLoader" in main and "prepare_native_shell.sh" in flow,
        "pinned_assets": "sha256sum -c" in runtime and 'filter="data"' in runtime,
        "not_advertising_old_test": "voice-17.2-amir-test" not in html,
    }
    for f in v["files"]:
        path=root/f["p"]
        checks["integrity:"+f["p"]]=path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()==f["h"]
    return {"version":v["version"],"checks":checks,"static_pass":all(checks.values()),
            "device_tests":{"install":"not_verified","data_preservation":"not_verified","offline_tts":"not_verified","system_tts":"not_verified","persian_stt":"not_verified","native_notification_delivery":"not_verified","local_llm":"not_verified"},
            "release_approved":False}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--root",type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument("--output",type=Path)
    args=parser.parse_args()
    report=scan(args.root)
    out=json.dumps(report,indent=2,ensure_ascii=False)+"\n"
    if args.output:args.output.write_text(out)
    print(out)
    return 0 if report["static_pass"] else 1
if __name__=="__main__":sys.exit(main())
