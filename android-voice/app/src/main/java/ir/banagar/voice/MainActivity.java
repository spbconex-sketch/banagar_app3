package ir.banagar.voice;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.*;
import android.webkit.*;
import android.widget.Toast;
import androidx.webkit.*;
import org.json.JSONObject;
import java.util.*;

public class MainActivity extends Activity {
    private static final String ORIGIN = "https://spbconex-sketch.github.io";
    private static final String PAGE = ORIGIN + "/banagar_app3/voice-duplex.html?android=1720&safe=1720";
    private WebView web;
    private TextToSpeech tts;
    private boolean ready, closed;
    private String current;
    private JavaScriptReplyProxy reply;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public void onReceivedError(WebView w, WebResourceRequest req, WebResourceError error) {
                if (req.isForMainFrame()) {
                    String msg = android.text.TextUtils.htmlEncode(error.getDescription().toString());
                    w.loadDataWithBaseURL(null, "<html dir='rtl'><meta charset='utf-8'><body style='background:#192630;color:white;padding:20px'><h2>خطای اتصال بناگر</h2><p>"+msg+"</p><p>اتصال اینترنت و Android System WebView را بررسی کنید و برنامه را دوباره باز کنید.</p><p>موتور امیر هنوز نصب نیست.</p></body></html>", "text/html", "UTF-8", null);
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
                return shouldOverrideUrlLoading(w, req.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, String url) {
                if (url.startsWith(ORIGIN + "/banagar_app3/voice-duplex.html?")) return false;
                if ((ORIGIN + "/banagar_app3/").equals(url)) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
                    catch (android.content.ActivityNotFoundException ignored) {}
                }
                return true;
            }
        });
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "BanagarTTS", Collections.singleton(ORIGIN),
                (view, message, origin, main, proxy) -> {
                    if (closed || !main || (view.getUrl()==null || !view.getUrl().startsWith(ORIGIN + "/banagar_app3/voice-duplex.html?"))
                            || message.getType() != WebMessageCompat.TYPE_STRING) return;
                    handle(message.getData(), proxy);
                });
        } else Toast.makeText(this, "Android System WebView را به‌روز کنید", Toast.LENGTH_LONG).show();
        tts = new TextToSpeech(this, result -> web.post(() -> {
            if (closed || result != TextToSpeech.SUCCESS) return;
            ready = true;
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                public void onStart(String id) {}
                public void onDone(String id) { web.post(() -> finishSpeech(id, "")); }
                public void onError(String id) { web.post(() -> finishSpeech(id, "خطای پخش صدا")); }
            });
        }));
        web.loadUrl(PAGE);
    }

    private void handle(String data, JavaScriptReplyProxy proxy) {
        if (data == null || data.length() > 16000) return;
        try {
            JSONObject request = new JSONObject(data);
            String action = request.getString("action");
            if ("stop".equals(action)) { stopSpeech(); return; }
            if (!"speak".equals(action)) return;
            String id = request.getString("id");
            String text = request.getString("text");
            if (id.length() > 64) return;
            stopSpeech();
            current = id;
            reply = proxy;
            if (!ready) { finishSpeech(id, "موتور گفتار آماده نیست"); return; }
            if (text.trim().isEmpty() || text.length() > TextToSpeech.getMaxSpeechInputLength()) {
                finishSpeech(id, "طول متن برای پخش مناسب نیست"); return;
            }
            if (tts.setLanguage(new Locale("fa", "IR")) < 0) {
                finishSpeech(id, "صدای فارسی را در تنظیمات گفتار اندروید نصب کنید"); return;
            }
            if (!request.optBoolean("online")) {
                Voice voice = tts.getVoice();
                if (voice == null || voice.isNetworkConnectionRequired()) {
                    boolean found = false;
                    Set<Voice> voices = tts.getVoices();
                    if (voices != null) for (Voice v : voices) {
                        if ("fa".equals(v.getLocale().getLanguage()) && !v.isNetworkConnectionRequired()
                                && tts.setVoice(v) == TextToSpeech.SUCCESS) { found = true; break; }
                    }
                    if (!found) { finishSpeech(id, "صدای آفلاین فارسی در دسترس نیست"); return; }
                }
            }
            if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) == TextToSpeech.ERROR)
                finishSpeech(id, "درخواست پخش پذیرفته نشد");
        } catch (org.json.JSONException ignored) {}
    }

    private void finishSpeech(String id, String error) {
        if (current == null || !current.equals(id)) return;
        current = null;
        if (!closed) reply.postMessage("[" + JSONObject.quote(id) + "," + JSONObject.quote(error) + "]");
        reply = null;
    }
    private void stopSpeech() {
        if (current != null) { tts.stop(); finishSpeech(current, "متوقف شد"); }
    }
    @Override protected void onStop() { stopSpeech(); super.onStop(); }
    @Override protected void onDestroy() {
        closed = true;
        stopSpeech();
        tts.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
