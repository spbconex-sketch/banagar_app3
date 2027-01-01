#!/usr/bin/env python3
"""Materialize verified web inputs at build time, never commit staging copies."""
import argparse, hashlib, json, shutil
from pathlib import Path
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('platform', choices=['android','desktop'])
args=parser.parse_args()
target=root/('android-voice/app/src/main/assets/web' if args.platform=='android' else 'desktop/web')
manifest=json.loads((root/'version.json').read_text(encoding='utf-8'))
assert manifest['version']==manifest['android']['version']==manifest['windows']['version']==manifest['web']['version']
target.mkdir(parents=True,exist_ok=True)
names=[]
for item in manifest['files']:
    name=item['p']
    if Path(name).name!=name: raise SystemExit('non-root asset '+name)
    data=(root/name).read_bytes()
    if hashlib.sha256(data).hexdigest()!=item['h']: raise SystemExit('integrity failure '+name)
    names.append(name)
    (target/name).write_bytes(data)
for name in ['sw.js','version.json']: shutil.copy2(root/name,target/name)
for f in target.iterdir():
    if f.is_file() and f.name not in names+['sw.js','version.json']: raise SystemExit('staging folder contains stale file: '+f.name)
print(f'{args.platform}: {len(names)+2} verified shared assets staged')
