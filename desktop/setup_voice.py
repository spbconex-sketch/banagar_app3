"""Download the already pinned Persian models. No business data is transmitted."""
import hashlib, pathlib, shutil, tempfile, urllib.request, zipfile, stat, sys
root=pathlib.Path(sys.argv[1])
root.mkdir(parents=True,exist_ok=True)
base='https://huggingface.co/rhasspy/piper-voices/resolve/main/fa/fa_IR/amir/medium/fa_IR-amir-medium'
def digest(path):
    with path.open('rb') as f: return hashlib.file_digest(f,'sha256').hexdigest()
def get(url,name,sha):
    p=root/name
    if p.is_file() and digest(p)==sha:return p
    tmp=root/(name+'.part')
    try:
        with urllib.request.urlopen(url,timeout=120) as r,tmp.open('wb') as out:
            size=0
            while chunk:=r.read(1024*1024):
                size+=len(chunk)
                if size>500*1024*1024: raise ValueError('model too large')
                out.write(chunk)
        if digest(tmp)!=sha: raise ValueError('model checksum')
        tmp.replace(p)
        return p
    finally:
        if tmp.exists():tmp.unlink()
get(base+'.onnx','fa.onnx','e8c2f4c8381bec787bec81cedf6d0b32ddeb5eaeb136cc1c554014614eefe443')
get(base+'.onnx.json','fa.onnx.json','fd8f253ea8b1233416d13fecc224ac72aede19e6eaf10a8ec9002dae46969130')
archive=get('https://alphacephei.com/vosk/models/vosk-model-small-fa-0.42.zip','fa.zip','977cb5faa538f3a835ccfd35f5f6d8284b5c450b89c700b9bd4736b66536ad46')
with tempfile.TemporaryDirectory(dir=root) as td:
    dest=pathlib.Path(td)
    with zipfile.ZipFile(archive) as z:
        total=0
        for item in z.infolist():
            p=pathlib.PurePosixPath(item.filename)
            if p.is_absolute() or '..' in p.parts or '\\' in item.filename or not p.parts or p.parts[0]!='vosk-model-small-fa-0.42' or stat.S_ISLNK(item.external_attr>>16):
                raise ValueError('unsafe archive')
            total+=item.file_size
            if total>500*1024*1024:raise ValueError('model too large')
            z.extract(item,dest)
    model=root/'vosk-model-small-fa-0.42'
    if model.exists():shutil.rmtree(model)
    (dest/model.name).replace(model)
(root/'installed-v1').write_text('piper-tts=1.9.2\nvosk=0.3.45\n',encoding='utf-8')
