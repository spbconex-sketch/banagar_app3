import base64,io,json,secrets,threading,time,wave,webbrowser,urllib.request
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
listen_lock=threading.Lock()
listeners={}
def listen_live(action,data):
    if not isinstance(data,dict): raise ValueError('invalid session')
    now=time.monotonic()
    with listen_lock:
        for sid,item in list(listeners.items()):
            if now-item['seen']>30 or now-item['start']>120:
                del listeners[sid]
        if action=='start':
            if len(listeners)>=4: raise ValueError('recognizers busy')
            sid=secrets.token_urlsafe(24)
            listeners[sid]={'rec':KaldiRecognizer(model,16000),'start':now,'seen':now,'words':[],'size':0}
            return {'ok':True,'id':sid}
        sid=data.get('id')
        if not isinstance(sid,str) or sid not in listeners: raise ValueError('invalid session')
        item=listeners[sid]
        item['seen']=now
        if action=='cancel':
            del listeners[sid]
            return {'ok':True}
        if action=='chunk':
            pcm=base64.b64decode(data.get('pcm',''),validate=True)
            if not 0<len(pcm)<=12000 or len(pcm)%2: raise ValueError('invalid PCM')
            item['size']+=len(pcm)
            if item['size']>16000*2*45:
                del listeners[sid]
                raise ValueError('audio limit')
            rec=item['rec']
            if rec.AcceptWaveform(pcm):
                item['words'].append(json.loads(rec.Result()).get('text',''))
                partial=''
            else:
                partial=json.loads(rec.PartialResult()).get('partial','')
            return {'ok':True,'text':' '.join(item['words']+[partial]).strip()}
        if action=='finish':
            del listeners[sid]
            final=json.loads(item['rec'].FinalResult()).get('text','')
            return {'ok':True,'text':' '.join(item['words']+[final]).strip()}
        raise ValueError('invalid operation')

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
        if self.path=='/voice-health': return self.send(json.dumps(dict(ok=True,language='fa-IR',speech=True,recognition=True,streaming=True)), 'application/json')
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
            if self.path in ('/listen/start','/listen/chunk','/listen/finish','/listen/cancel'):
                return self.send(json.dumps(listen_live(self.path.rsplit('/',1)[1],json.loads(data)),ensure_ascii=False),'application/json')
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
