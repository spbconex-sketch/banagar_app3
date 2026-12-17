package ir.banagar.voice;
import android.content.Context;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import org.json.JSONObject;
import java.util.Locale;

public final class BanagarVoice {
 private TextToSpeech tts;
 private volatile boolean ready;
 private final WebView web;
 public BanagarVoice(Context context, WebView web, String enginePackage) {
  this.web=web;
  TextToSpeech.OnInitListener init = status -> web.post(() -> {
   ready=status==TextToSpeech.SUCCESS;
   if(ready) tts.setOnUtteranceProgressListener(new UtteranceProgressListener(){
    public void onStart(String id){}
    public void onDone(String id){result(id,"");}
    public void onError(String id){result(id,"Android TTS error");}
   });
  });
  tts=enginePackage==null?new TextToSpeech(context,init):new TextToSpeech(context,init,enginePackage);
 }
 private void result(String id,String error){
  web.post(()->web.evaluateJavascript("window.banagarNativeVoiceResult?.("+JSONObject.quote(id)+","+JSONObject.quote(error)+")",null));
 }
 @JavascriptInterface public void speak(String text,String id){
  web.post(()->{
   if(!ready){result(id,"Android TTS not ready");return;}
   if(tts.setLanguage(new Locale("fa","IR"))<0){result(id,"Persian unavailable");return;}
   if(tts.speak(text,TextToSpeech.QUEUE_FLUSH,null,id)==TextToSpeech.ERROR)result(id,"Android TTS rejected request");
  });
 }
 @JavascriptInterface public void stop(){web.post(()->{if(tts!=null)tts.stop();});}
 public void close(){ready=false;if(tts!=null)tts.shutdown();}
}
