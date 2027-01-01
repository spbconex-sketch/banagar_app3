"""Tests protocol, expiry, partial recognition and limits with fake voice models."""
import base64, importlib.util, pathlib, sys, types, unittest
class Voice:
    @staticmethod
    def load(*a): return Voice()
class Model:
    def __init__(self,*a): pass
class Recognizer:
    def __init__(self,*a): self.n=0
    def AcceptWaveform(self,data): self.n+=1; return self.n==2
    def PartialResult(self): return '{"partial":"سلام"}'
    def Result(self): return '{"text":"سلام هادی"}'
    def FinalResult(self): return '{"text":"جان"}'
sys.modules['piper_tts']=types.SimpleNamespace(PiperVoice=Voice)
sys.modules['vosk']=types.SimpleNamespace(Model=Model, KaldiRecognizer=Recognizer, SetLogLevel=lambda n:None)
spec=importlib.util.spec_from_file_location('server',pathlib.Path(__file__).parents[1]/'windows-voice'/'server.py')
server=importlib.util.module_from_spec(spec); spec.loader.exec_module(server)
class TestVoice(unittest.TestCase):
    def setUp(self): server.listeners.clear()
    def test_partial_final(self):
        sid=server.listen_live('start',{})['id']; self.assertEqual(len(sid),32)
        data={'id':sid,'pcm':base64.b64encode(b'\x00\x00'*3200).decode()}
        self.assertEqual(server.listen_live('chunk',data)['text'],'سلام')
        self.assertEqual(server.listen_live('chunk',data)['text'],'سلام هادی')
        self.assertEqual(server.listen_live('finish',{'id':sid})['text'],'سلام هادی جان')
        with self.assertRaises(ValueError): server.listen_live('chunk',data)
    def test_invalid_audio_cancel_and_capacity(self):
        ids=[server.listen_live('start',{})['id'] for _ in range(4)]
        with self.assertRaises(ValueError): server.listen_live('start',{})
        for bad in ['!',base64.b64encode(b'1').decode(),base64.b64encode(b'x'*12002).decode()]:
            with self.assertRaises(ValueError): server.listen_live('chunk',{'id':ids[0],'pcm':bad})
        server.listen_live('cancel',{'id':ids[0]});self.assertEqual(len(server.listeners),3)
        server.listeners[ids[1]]['seen']-=31
        server.listen_live('start',{});self.assertEqual(len(server.listeners),3)
if __name__=='__main__':unittest.main()
