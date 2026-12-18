package ir.banagar.voice;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.*;
import android.speech.SpeechRecognizer;
import android.speech.RecognizerIntent;
import android.speech.RecognitionListener;
import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.webkit.*;
import android.widget.Toast;
import androidx.webkit.*;
import org.json.JSONObject;
import java.util.*;
import java.io.*;
import java.security.MessageDigest;
import android.database.Cursor;
import android.provider.OpenableColumns;

public class MainActivity extends Activity {
    private static final String ORIGIN = "https://spbconex-sketch.github.io";
    private static final String PAGE = ORIGIN + "/banagar_app3/amir-bridge.html";
    private WebView web;
    private TextToSpeech tts;
    private boolean ready, closed;
    private String current;
    private JavaScriptReplyProxy reply;
    private JavaScriptReplyProxy importReply;
    private SpeechRecognizer speechRecognizer;
    private JavaScriptReplyProxy listenReply;
    private static final int REQUEST_MIC = 7813;
    private ValueCallback<Uri[]> fileChooserCallback;
    private static final int PICK_WEB_FILE = 7812;
    private static final int PICK_MODEL = 7811;
    private static final long MAX_MODEL_BYTES = 250L * 1024 * 1024;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileChooserCallback != null) { fileChooserCallback.onReceiveValue(null); }
                fileChooserCallback = callback;
                try {
                    Intent intent = params.createIntent();
                    startActivityForResult(intent, PICK_WEB_FILE);
                    return true;
                } catch (Exception e) {
                    fileChooserCallback = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "انتخاب فایل در این گوشی در دسترس نیست", Toast.LENGTH_LONG).show();
                    return false;
                }
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, String url) {
                if (url != null && url.startsWith(ORIGIN + "/banagar_app3/")) return false;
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
                    if (closed || !main || view.getUrl() == null || !view.getUrl().startsWith(ORIGIN + "/banagar_app3/")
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
            if ("capabilities".equals(action)) {
                JSONObject out = new JSONObject();
                out.put("type","amirCapabilities");
                out.put("apiVersion",1);
                out.put("nativeBridge",true);
                out.put("persianTts",ready);
                out.put("persianStt",SpeechRecognizer.isRecognitionAvailable(this));
                out.put("offlineAmirInference",false);
                out.put("systemTtsService",false);
                out.put("modelImport",true);
                proxy.postMessage(out.toString());
                return;
            }
            if ("stop".equals(action)) { stopSpeech(); if(speechRecognizer != null) speechRecognizer.cancel(); return; }
            if ("listen".equals(action)) { listenReply = proxy; startListening(); return; }
            if ("importAmirModel".equals(action)) {
                importReply = proxy;
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("*/*");
                startActivityForResult(pick, PICK_MODEL);
                return;
            }
            if ("amirModelStatus".equals(action)) {
                modelReply(proxy, "status", getPreferences(MODE_PRIVATE).getString("amir_model_info", "هیچ مدل بومی تأییدشده‌ای نصب نیست"));
                return;
            }
            if ("approveAmirModel".equals(action)) {
                modelReply(proxy, "not_ready", "فایل ذخیره شده است؛ فعال‌سازی موتور امیر نیازمند مفسر مدل سازگار و آزمون خروجی صوتی است. تأیید فایل به معنی فعال‌شدن موتور نیست.");
                return;
            }
            if ("openTtsSettings".equals(action)) {
                try { startActivity(new Intent("com.android.settings.TTS_SETTINGS")); }
                catch (android.content.ActivityNotFoundException e) {
                    Toast.makeText(this, "تنظیمات گفتار در این گوشی در دسترس نیست", Toast.LENGTH_LONG).show();
                }
                return;
            }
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


    private void sendTranscript(String transcript, String error) {
        if (closed || listenReply == null) return;
        try {
            JSONObject msg = new JSONObject();
            msg.put("type", "speechResult");
            msg.put("transcript", transcript);
            msg.put("error", error);
            listenReply.postMessage(msg.toString());
        } catch (Exception ignored) {}
    }
    private void startListening() {
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQUEST_MIC);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            sendTranscript("", "سرویس تشخیص گفتار روی گوشی نصب یا فعال نیست");
            return;
        }
        try {
            if (speechRecognizer != null) { speechRecognizer.destroy(); speechRecognizer = null; }
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) {}
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float rmsdB) {}
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() {}
                @Override public void onError(int error) {
                    sendTranscript("", "خطای تشخیص گفتار اندروید (" + error + ")؛ مجوز و سرویس گفتار را بررسی کنید");
                }
                @Override public void onResults(Bundle results) {
                    ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    sendTranscript(matches != null && !matches.isEmpty() ? matches.get(0) : "", "");
                }
                @Override public void onPartialResults(Bundle partialResults) {}
                @Override public void onEvent(int eventType, Bundle params) {}
            });
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "fa-IR");
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "fa-IR");
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            speechRecognizer.startListening(intent);
        } catch (Exception e) { sendTranscript("", "شروع میکروفن ناموفق بود: " + e.getMessage()); }
    }
    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQUEST_MIC) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) startListening();
            else sendTranscript("", "مجوز میکروفن داده نشد؛ از تنظیمات برنامه آن را فعال کنید");
        }
    }

    private void modelReply(JavaScriptReplyProxy proxy, String status, String message) {
        if (proxy == null || closed) return;
        try { JSONObject o = new JSONObject(); o.put("type","amirModel"); o.put("status",status); o.put("message",message); proxy.postMessage(o.toString()); }
        catch (Exception ignored) {}
    }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode,resultCode,data);
        if (requestCode == PICK_WEB_FILE) {
            if (fileChooserCallback != null) {
                fileChooserCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
                fileChooserCallback = null;
            }
            return;
        }
        if (requestCode != PICK_MODEL) return;
        final JavaScriptReplyProxy p = importReply;
        importReply = null;
        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            modelReply(p,"cancelled","انتخاب فایل لغو شد"); return;
        }
        Uri uri = data.getData();
        new Thread(() -> {
            String result, status;
            File staged = new File(getFilesDir(),"amir-model-pending.tmp");
            try {
                String name = "model";
                try (Cursor c = getContentResolver().query(uri,null,null,null,null)) {
                    if (c != null && c.moveToFirst()) {
                        int n=c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                        if(n>=0) name=c.getString(n);
                    }
                }
                if (name != null && name.toLowerCase(Locale.ROOT).endsWith(".zip"))
                    throw new IOException("فایل ZIP ممکن است بسته نصب APK باشد؛ برای جلوگیری از ثبت فایل اشتباه، فقط فایل مدل مستقل مانند ONNX یا GGUF را انتخاب کنید");
                if (name == null || !name.toLowerCase(Locale.ROOT).matches(".*\\.(onnx|bin|json|safetensors|gguf|ort)"))
                    throw new IOException("فرمت فایل مدل پشتیبانی نمی‌شود");
                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                long size=0;
                try (InputStream in=getContentResolver().openInputStream(uri);
                     OutputStream out=new FileOutputStream(staged)) {
                    if(in==null) throw new IOException("خواندن فایل ممکن نیست");
                    byte[] buf=new byte[65536]; int n;
                    while((n=in.read(buf))!=-1) {
                        size+=n;
                        if(size>MAX_MODEL_BYTES) throw new IOException("حجم فایل بیشتر از ۲۵۰ مگابایت است");
                        digest.update(buf,0,n); out.write(buf,0,n);
                    }
                }
                if(size==0) throw new IOException("فایل خالی است");
                StringBuilder hash=new StringBuilder();
                for(byte b:digest.digest()) hash.append(String.format(Locale.ROOT,"%02x",b & 255));
                File dest=new File(getFilesDir(),"amir-model-pending.data");
                if(dest.exists() && !dest.delete()) throw new IOException("حذف فایل موقت قبلی ممکن نیست");
                if(!staged.renameTo(dest)) throw new IOException("انتقال فایل به حافظه خصوصی ممکن نیست");
                result="فایل در حافظه خصوصی اندروید ذخیره شد؛ "+name+" | "+size+" بایت | SHA-256: "+hash+" | وضعیت: در انتظار اعتبارسنجی موتور";
                getPreferences(MODE_PRIVATE).edit().putString("amir_model_info",result).apply();
                status="stored_pending";
            } catch(Exception e) {
                staged.delete(); result="خطا: "+e.getMessage();status="error";
            }
            final String message=result, state=status;
            runOnUiThread(()->modelReply(p,state,message));
        }).start();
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
        if (speechRecognizer != null) { speechRecognizer.destroy(); speechRecognizer = null; }
        if (fileChooserCallback != null) { fileChooserCallback.onReceiveValue(null); fileChooserCallback = null; }
        stopSpeech();
        tts.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
