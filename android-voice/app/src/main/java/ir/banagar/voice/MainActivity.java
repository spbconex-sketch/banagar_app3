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
    private static final String PAGE = ORIGIN + "/banagar_app3/?android=1720&safe=1740";
    private WebView web;
    private final java.util.concurrent.ExecutorService worker = java.util.concurrent.Executors.newSingleThreadExecutor();
    private com.k2fsa.sherpa.onnx.OfflineTts amir;
    private android.media.MediaPlayer player;
    private java.io.File playingFile;
    private volatile long speechGeneration;
    private void copyAssets(String path, java.io.File dest) throws java.io.IOException {
        String[] children = getAssets().list(path);
        if (children != null && children.length > 0) {
            dest.mkdirs();
            for (String child : children) copyAssets(path+"/"+child,new java.io.File(dest,child));
        } else {
            dest.getParentFile().mkdirs();
            try (java.io.InputStream in=getAssets().open(path); java.io.FileOutputStream out=new java.io.FileOutputStream(dest)) {
                byte[] b=new byte[65536]; int n; while((n=in.read(b))!=-1) out.write(b,0,n);
            }
        }
    }
    private void prepareAmir() throws java.io.IOException {
                if (amir == null) {
                    java.io.File dir=new java.io.File(getFilesDir(),"amir172");
                    java.io.File imported = new java.io.File(getFilesDir(), "amir-imported");
                    if (imported.isDirectory()) { PiperModelFiles.validate(imported); dir = imported; }
                    else copyAssets("amir",dir);
                    com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig v=new com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig();
                    v.setModel(new java.io.File(dir, dir.equals(imported) ? PiperModelFiles.MODEL : "model.onnx").getPath());
                    v.setTokens(new java.io.File(dir,"tokens.txt").getPath());
                    v.setDataDir(new java.io.File(dir,"espeak-ng-data").getPath());
                    com.k2fsa.sherpa.onnx.OfflineTtsModelConfig m=new com.k2fsa.sherpa.onnx.OfflineTtsModelConfig();
                    m.setVits(v); m.setNumThreads(2);
                    com.k2fsa.sherpa.onnx.OfflineTtsConfig c=new com.k2fsa.sherpa.onnx.OfflineTtsConfig();
                    c.setModel(m);
                    amir=new com.k2fsa.sherpa.onnx.OfflineTts(null,c);
                }

    }
    private void speakAmir(String text, String id) {
        final long generation = speechGeneration;
        worker.execute(() -> {
            if (generation != speechGeneration) return;
            try {
                prepareAmir();
                com.k2fsa.sherpa.onnx.GeneratedAudio audio=amir.generate(text,0,1.0f);
                java.io.File wav=java.io.File.createTempFile("amir",".wav",getCacheDir());
                try {
                    if (audio.getSamples().length == 0 || !audio.save(wav.getPath())) throw new java.io.IOException("Empty audio");
                } catch (Exception | LinkageError e) { wav.delete(); throw e; }
                if (generation != speechGeneration) { wav.delete(); return; }
                runOnUiThread(() -> {
                    if(closed || generation != speechGeneration || !id.equals(current)) {wav.delete();return;}
                    try {
                        playingFile=wav;
                        player=new android.media.MediaPlayer();
                        player.setDataSource(wav.getPath());
                        player.setOnCompletionListener(mp->{if (player != mp) return; releasePlayer(); finishSpeech(id,"");});
                        player.setOnPreparedListener(mp -> { if (player == mp && generation == speechGeneration) mp.start(); });
                        player.setOnErrorListener((mp, what, extra) -> { if (player == mp) { releasePlayer(); finishSpeech(id,"خطای پخش صدا"); } return true; });
                        player.prepareAsync();
                    } catch(Exception e){releasePlayer();wav.delete();finishSpeech(id,e.toString());}
                });
            } catch(Throwable e){runOnUiThread(()->{ if (generation == speechGeneration) finishSpeech(id,"Amir: "+e.toString()); });}
        });
    }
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
        web.getSettings().setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public void onReceivedError(WebView w, WebResourceRequest req, WebResourceError error) {
                if (req.isForMainFrame()) {
                    String msg = android.text.TextUtils.htmlEncode(error.getDescription().toString());
                    w.loadDataWithBaseURL(null, "<html dir='rtl'><meta charset='utf-8'><body style='background:#192630;color:white;padding:20px'><h2>خطای اتصال بناگر</h2><p>"+msg+"</p><p>اتصال اینترنت و Android System WebView را بررسی کنید و برنامه را دوباره باز کنید.</p><p>وضعیت موتور امیر از این خطای اتصال قابل تشخیص نیست.</p></body></html>", "text/html", "UTF-8", null);
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
                return shouldOverrideUrlLoading(w, req.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, String url) {
                if (url.startsWith(ORIGIN + "/banagar_app3/")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
                catch (android.content.ActivityNotFoundException ignored) {}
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
        worker.execute(() -> {
            try { prepareAmir(); }
            catch (Throwable e) { android.util.Log.e("BanagarAmir", "Amir warmup failed", e); }
        });
        web.loadUrl(PAGE + "&refresh=" + System.currentTimeMillis());
    }

    private static final int PICK_AMIR = 1721;
    private static final int RECOGNIZE_FA = 1722;
    private void startPersianRecognition() {
        try {
            Intent intent = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "fa-IR");
            intent.putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT, "با امیر صحبت کنید");
            startActivityForResult(intent, RECOGNIZE_FA);
        } catch (Exception e) { sendTranscript("", "سرویس تشخیص گفتار فارسی در گوشی در دسترس نیست"); }
    }
    private void sendTranscript(String value, String error) {
        if (closed || web == null) return;
        web.evaluateJavascript("window.banagarNativeTranscript&&window.banagarNativeTranscript(" + JSONObject.quote(value) + "," + JSONObject.quote(error) + ")", null);
    }
    @Override public boolean onCreateOptionsMenu(android.view.Menu menu) {
        menu.add("وارد کردن مدل امیر (ZIP)");
        return true;
    }
    @Override public boolean onOptionsItemSelected(android.view.MenuItem item) {
        Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        pick.setType("application/zip");
        pick.addCategory(Intent.CATEGORY_OPENABLE);
        startActivityForResult(pick, PICK_AMIR);
        return true;
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == RECOGNIZE_FA) {
            if (result == RESULT_OK && data != null) {
                java.util.ArrayList<String> words = data.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
                sendTranscript(words != null && !words.isEmpty() ? words.get(0) : "", "");
            } else sendTranscript("", "تشخیص گفتار لغو شد یا نتیجه‌ای دریافت نشد");
            return;
        }
        if (request != PICK_AMIR || result != RESULT_OK || data == null || data.getData() == null || closed) return;
        final Uri uri = data.getData();
        stopSpeech();
        worker.execute(() -> {
            java.io.File staging = new java.io.File(getFilesDir(), "amir-stage-" + java.util.UUID.randomUUID());
            java.io.File target = new java.io.File(getFilesDir(), "amir-imported");
            try (java.io.InputStream in = getContentResolver().openInputStream(uri)) {
                if (in == null) throw new java.io.IOException("Cannot open ZIP");
                if (target.exists()) throw new java.io.IOException("Imported model already exists");
                java.io.File root = PiperModelFiles.extractZip(in, staging);
                if (!root.renameTo(target)) throw new java.io.IOException("Cannot activate model");
                if (!root.equals(staging)) staging.delete();
                if (amir != null) { amir.release(); amir = null; }
                runOnUiThread(() -> { if (!closed) Toast.makeText(this, "مدل امیر وارد شد؛ آماده آزمایش", Toast.LENGTH_LONG).show(); });
            } catch (Exception e) {
                runOnUiThread(() -> { if (!closed) Toast.makeText(this, "خطای ورود مدل: " + e.getMessage(), Toast.LENGTH_LONG).show(); });
            }
        });
    }

    private void handle(String data, JavaScriptReplyProxy proxy) {
        if (data == null || data.length() > 16000) return;
        try {
            JSONObject request = new JSONObject(data);
            String action = request.getString("action");
            if ("stop".equals(action)) { stopSpeech(); return; }
            if ("listen".equals(action)) { startPersianRecognition(); return; }
            if (!"speak".equals(action)) return;
            String id = request.getString("id");
            String text = request.getString("text");
            if (id.length() > 64) return;
            stopSpeech();
            current = id;
            reply = proxy;
            if (text.trim().isEmpty() || text.length()>1000) {finishSpeech(id,"متن نامعتبر");return;}
            speakAmir(text,id);
        } catch (org.json.JSONException ignored) {}
    }

    private void finishSpeech(String id, String error) {
        if (current == null || !current.equals(id)) return;
        current = null;
        if (!closed) reply.postMessage("[" + JSONObject.quote(id) + "," + JSONObject.quote(error) + "]");
        reply = null;
    }
    private void releasePlayer() {
        if (player != null) { player.release(); player = null; }
        if (playingFile != null) { playingFile.delete(); playingFile = null; }
    }
    private void stopSpeech() {
        speechGeneration++;
        releasePlayer();
        if (current != null) { if (tts != null) tts.stop(); finishSpeech(current, "متوقف شد"); }
    }
    @Override protected void onStop() { stopSpeech(); super.onStop(); }
    @Override protected void onDestroy() {
        closed = true;
        stopSpeech();
        if (tts != null) tts.shutdown();
        worker.execute(() -> { if (amir != null) { amir.release(); amir = null; } });
        worker.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
