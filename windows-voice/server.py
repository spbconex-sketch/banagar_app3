import io,json,threading,wave,webbrowser,urllib.request
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from piper_tts import PiperVoice
from vosk import Model,KaldiRecognizer,SetLogLevel
SetLogLevel(-1)
host='127.0.0.1:17827'
origin='http://'+host
folder=Path(__file__).parent/'web'
voice=PiperVoice.load('fa.onnx')
model=Model('vosk-model-small-fa-0.42')
lock=threading.Lock()
def speak(text):
    buf=io.BytesIO()
    with lock,wave.open(buf,'wb') as out: voice.synthesize_wav(text,out)
    return buf.getvalue()
def chat(messages):
    turns=[{'role':'system','content':'تو دستیار بناگر هستی. فقط فارسی، کوتاه و روان و بدون نشانه‌های قالب‌بندی پاسخ بده.'}]
    for item in messages[-8:]:
        if item['role'] in ('user','assistant'):
            turns.append({'role':item['role'],'content':str(item['content'])[:1800]})
    body=json.dumps(dict(model='qwen2.5:3b',messages=turns,stream=False,options={'num_predict':180,'temperature':0.3})).encode()
    req=urllib.request.Request('http://127.0.0.1:11434/api/chat',body,{'Content-Type':'application/json'})
    with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req,timeout=180) as r:
        return json.load(r)['message']['content'].strip()
class Handler(BaseHTTPRequestHandler):
    def send(self,data,mime='text/plain; charset=utf-8',code=200):
        if isinstance(data,str): data=data.encode()
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; media-src blob:; frame-ancestors 'none'; base-uri 'none'")
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.headers.get('Host')!=host: return self.send_error(403)
        if self.path=='/health':
            ready=False
            try:
                with urllib.request.build_opener(urllib.request.ProxyHandler({})).open('http://127.0.0.1:11434/api/tags',timeout=3) as r:
                    ready=any(m.get('name')=='qwen2.5:3b' for m in json.load(r)['models'])
            except (OSError,ValueError,TypeError,AttributeError): pass
            return self.send(json.dumps(dict(chat=ready)),'application/json')
        if self.path=='/': return self.send((folder/'index.html').read_bytes(),'text/html; charset=utf-8')
        if self.path=='/app.js': return self.send((folder/'app.js').read_bytes(),'text/javascript')
        self.send_error(404)
    def do_POST(self):
        if self.headers.get('Host')!=host or self.headers.get('Origin')!=origin or self.headers.get('X-Banagar')!='1': return self.send_error(403)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=1200000: return self.send_error(413)
            data=self.rfile.read(n)
            if self.path=='/voice': return self.send(speak(data.decode()[:1800]),'audio/wav')
            if self.path=='/listen':
                rec=KaldiRecognizer(model,16000)
                rec.AcceptWaveform(data)
                return self.send(json.loads(rec.FinalResult())['text'])
            if self.path=='/chat': return self.send(chat(json.loads(data)))
            self.send_error(404)
        except Exception:
            self.send('اجرای Ollama و نصب مدل qwen2.5:3b را بررسی کنید.' if self.path=='/chat' else 'پردازش صدا انجام نشد. دوباره تلاش کنید.',code=503)
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',17827),Handler) as server:
        print(origin+'  |  Ctrl+C to stop',flush=True)
        webbrowser.open(origin)
        server.serve_forever()
