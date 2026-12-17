import hashlib, urllib.request, shutil, zipfile
from pathlib import Path
base='https://huggingface.co/rhasspy/piper-voices/resolve/main/fa/fa_IR/amir/medium/fa_IR-amir-medium'
def get(url,name,digest):
    p=Path(name)
    if p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()==digest: return
    print('Downloading',name,flush=True)
    tmp=p.with_suffix('.part')
    with urllib.request.urlopen(url,timeout=120) as r,tmp.open('wb') as out:
        shutil.copyfileobj(r,out)
    if hashlib.sha256(tmp.read_bytes()).hexdigest()!=digest: raise ValueError('Checksum mismatch: '+name)
    tmp.replace(p)
get(base+'.onnx','fa.onnx','e8c2f4c8381bec787bec81cedf6d0b32ddeb5eaeb136cc1c554014614eefe443')
get(base+'.onnx.json','fa.onnx.json','fd8f253ea8b1233416d13fecc224ac72aede19e6eaf10a8ec9002dae46969130')
get('https://alphacephei.com/vosk/models/vosk-model-small-fa-0.42.zip','fa.zip','977cb5faa538f3a835ccfd35f5f6d8284b5c450b89c700b9bd4736b66536ad46')
with zipfile.ZipFile('fa.zip') as archive: archive.extractall()
print('Persian voice and recognition installed.')
