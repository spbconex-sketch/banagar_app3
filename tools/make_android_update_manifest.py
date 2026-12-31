#!/usr/bin/env python3
"""Generate the update descriptor from a verified CI signed artifact; never use QA."""
import hashlib,json,pathlib,re,sys,shutil
src=pathlib.Path(sys.argv[1])
dest=pathlib.Path(sys.argv[2])
m=json.loads((src/'metadata/build-manifest.json').read_text())
assert m['repository']=='spbconex-sketch/banagar_app3' and m['release_signing_configured'] is True
v=m['version'];assert re.fullmatch(r'\d{1,3}\.\d{1,3}\.\d{1,3}',v)
a=next(x for x in m['artifacts'] if x['channel']=='migration-candidate')
apk=src/'stable/Banagar-Automation-Signed-Candidate.apk'
pin='2abf90185ef04ce351cad285a6f47616e9404cb0429cbb8a80d80e0bcffd1dd2'
assert a['package']=='ir.banagar.automation' and a['certificate_sha256']==pin
assert "versionName='"+v+"'" in a['package_metadata']
code=int(re.search(r"versionCode='(\d+)'",a['package_metadata']).group(1))
assert code>17048 and apk.stat().st_size==a['size']
with apk.open('rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()==a['sha256']
dest.mkdir(parents=True,exist_ok=True)
name=f'Banagar-Automation-{v}.apk';shutil.copyfile(apk,dest/name)
notes='نسخه آزمایشی یکپارچه بناگر؛ به‌روزرسانی مستقیم داخل برنامه با تأیید نصب اندروید. آزمون عملی گوشی هنوز تأیید نشده است.'
if v=='18.6.6':
    notes='نسخه آزمایشی ۱۸.۶.۶ بناگر اصلی: اتاق فرمان، هادی و جارویس، گراک صوتی و متنی با کد موقت، و حفظ آدرس و اتصال قبلی. قبل از نصب پشتیبان بگیرید. آزمون عملی گوشی و اتصال واقعی گراک هنوز تأیید نشده است.'
(dest/'android-update.json').write_text(json.dumps({'schema':1,'channel':'banagar-android','package':a['package'],'version':v,'versionCode':code,'certificate_sha256':pin,'apk':name,'sha256':a['sha256'],'size':a['size'],'notes':notes},ensure_ascii=False,indent=2)+'\n')
print(f'Validated {v} / {code}; publication NOT performed')
