#!/usr/bin/env python3
"""Stage only known public web assets, never private files, backups, native source or installers."""
import hashlib
import json
from pathlib import Path
import re
import shutil
import sys

root=Path(__file__).resolve().parents[1]
dst=Path(sys.argv[1]).resolve()
if dst.exists():
    raise SystemExit("output directory must be new")
m=json.loads((root/'version.json').read_text())
if m['web']['releaseApproved'] is not False:
    raise SystemExit("this workflow is for QA previews only")
dst.mkdir(parents=True)
allowed={"html","js","json","webp","png","svg"}
for item in m['files']:
    name=item['p']
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_.-]*',name) or (name.rsplit('.',1)[-1] not in allowed and name!='Banagar-Grok-Token.ps1'):
        raise SystemExit("unexpected path or file type")
    src=root/name
    if src.is_symlink() or hashlib.sha256(src.read_bytes()).hexdigest()!=item['h']:
        raise SystemExit("asset integrity mismatch: "+name)
    shutil.copyfile(src,dst/name)
for name in ['sw.js','version.json','.nojekyll']:
    shutil.copyfile(root/name,dst/name)
assert (dst/'index.html').is_file() and (dst/'install.html').is_file()
print(f'{len(list(dst.iterdir()))} public static files; no private installers or directories')
