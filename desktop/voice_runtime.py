"""Offline Windows voice worker. Input/output over stdio only; no listening port."""
import base64, json, io, pathlib, sys, wave
def main():
    root=pathlib.Path(sys.argv[1])
    request=json.loads(sys.stdin.buffer.read(4*1024*1024).decode("utf-8"))
    task=request["action"]
    if task=="speak":
        from piper_tts import PiperVoice, SynthesisConfig
        text=request["text"]
        if not isinstance(text,str) or not text.strip() or len(text)>3500: raise ValueError("text")
        rate=max(.55,min(1.65,float(request.get("rate",1))))
        voice=PiperVoice.load(str(root/"fa.onnx"),config_path=str(root/"fa.onnx.json"))
        buf=io.BytesIO()
        with wave.open(buf,"wb") as w: voice.synthesize_wav(text,w,syn_config=SynthesisConfig(length_scale=1/rate))
        return {"ok":True,"wav":base64.b64encode(buf.getvalue()).decode("ascii")}
    if task=="listen":
        from vosk import Model, KaldiRecognizer, SetLogLevel
        SetLogLevel(-1)
        pcm=base64.b64decode(request["pcm"],validate=True)
        if not pcm or len(pcm)>16000*2*12 or len(pcm)%2: raise ValueError("pcm")
        rec=KaldiRecognizer(Model(str(root/"vosk-model-small-fa-0.42")),16000)
        parts=[]
        for i in range(0,len(pcm),8000):
            if rec.AcceptWaveform(pcm[i:i+8000]):parts.append(json.loads(rec.Result()).get("text",""))
        parts.append(json.loads(rec.FinalResult()).get("text",""))
        text=" ".join(x for x in parts if x).strip()
        return {"ok":bool(text),"transcript":text,"error":"" if text else "گفتاری تشخیص داده نشد."}
    if task=="status":
        from piper_tts import PiperVoice
        from vosk import Model
        return {"ok":True}
    raise ValueError("action")
try:
    result=main()
except Exception:
    result={"ok":False,"error":"پردازش محلی صدا ناموفق بود. نصب مدل، فضای دیسک و مجوز میکروفون را بررسی کنید."}
print(json.dumps(result,ensure_ascii=True),flush=True)
