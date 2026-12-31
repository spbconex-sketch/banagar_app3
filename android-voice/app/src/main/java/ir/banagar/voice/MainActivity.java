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
    private static final String PAGE = ORIGIN + "/banagar_app3/index.html";
    private WebView web;
    private volatile boolean closed;
    private final java.util.concurrent.ExecutorService worker = java.util.concurrent.Executors.newSingleThreadExecutor();
    private final java.util.concurrent.ExecutorService voiceWorker = java.util.concurrent.Executors.newSingleThreadExecutor();
    private volatile android.media.AudioTrack activeSpeechTrack;
    private volatile long speechGeneration;
    private long listenGeneration;
    private String current;
    private JavaScriptReplyProxy reply;
    private JavaScriptReplyProxy importReply;
    private SpeechRecognizer speechRecognizer;
    private JavaScriptReplyProxy listenReply;
    private static final int REQUEST_MIC = 7813;
    private static final int REQUEST_GROK_MIC = 7819;
    private PermissionRequest pendingGrokMic;
    private ValueCallback<Uri[]> fileChooserCallback;
    private static final int PICK_WEB_FILE = 7812;
    private static final int PICK_MODEL = 7811;
    private static final int PICK_MIGRATION = 7814;
    private static final long MAX_BACKUP_BYTES = 128L * 1024 * 1024;
    private static final String MIGRATION_PATH = "/banagar_app3/_local_migration/";
    private JavaScriptReplyProxy migrationReply;
    private volatile File migrationFile;
    private volatile String migrationToken;
    private WebViewAssetLoader shellLoader;
    private boolean qaBuild;
    private BanagarUpdater updater;
    private BanagarDocumentShare documentShare;
    private BanagarBiometric biometric;
    private BanagarPublicSite publicSite;
    private BanagarNotifications notifications;
    private HadiLibrary hadiLibrary;
    private static final int PICK_CONTACT=7816;
    private JavaScriptReplyProxy contactReply;
    private String contactRequestId;
    private void contactResult(JavaScriptReplyProxy proxy,String id,boolean ok,String name,String phone,String error){
        if(proxy==null)return;try{JSONObject out=new JSONObject();out.put("type","hadiContact");out.put("requestId",id);out.put("ok",ok);out.put("name",name);out.put("phone",phone);out.put("error",error);proxy.postMessage(out.toString());}catch(Exception ignored){}
    }
    // Bulk read is only initiated by a visible user action and requires a fresh native confirmation.
    private static final int REQUEST_CONTACTS_BULK=7817;
    private JavaScriptReplyProxy bulkContactReply;
    private String bulkContactId;
    private void bulkContactResult(JavaScriptReplyProxy proxy,String id,org.json.JSONArray contacts,String error){
        if(proxy==null||closed)return;
        try{JSONObject out=new JSONObject();out.put("type","hadiContact");out.put("requestId",id);
            out.put("ok",contacts!=null);if(contacts!=null)out.put("contacts",contacts);else out.put("error",error);
            proxy.postMessage(out.toString());
        }catch(Exception ignored){}
    }
    private void finishBulkContacts(org.json.JSONArray contacts,String error){
        JavaScriptReplyProxy proxy=bulkContactReply;String id=bulkContactId;
        bulkContactReply=null;bulkContactId=null;bulkContactResult(proxy,id,contacts,error);
    }
    private void beginBulkContacts(JavaScriptReplyProxy proxy,String id){
        if(bulkContactReply!=null){bulkContactResult(proxy,id,null,"خواندن قبلی هنوز در حال اجرا است");return;}
        bulkContactReply=proxy;bulkContactId=id;
        new android.app.AlertDialog.Builder(this).setTitle("دسترسی به دفترچه تلفن")
            .setMessage("نام، شماره، ایمیل و شرکت مخاطبین خوانده می‌شوند. برنامه پیش از ثبت محلی دوباره تأیید شما را می‌گیرد. این عملیات اطلاعات را به اینترنت ارسال نمی‌کند.")
            .setPositiveButton("اجازه خواندن",(d,w)->{
                if(checkSelfPermission(Manifest.permission.READ_CONTACTS)==PackageManager.PERMISSION_GRANTED)readBulkContacts();
                else requestPermissions(new String[]{Manifest.permission.READ_CONTACTS},REQUEST_CONTACTS_BULK);
            }).setNegativeButton("لغو",(d,w)->finishBulkContacts(null,"دسترسی لغو شد"))
            .setOnCancelListener(d->finishBulkContacts(null,"دسترسی لغو شد")).show();
    }
    private static final class ContactRow{
        String name="",email="",company="";
        final LinkedHashSet<String> phones=new LinkedHashSet<>();
    }
    private static String contactValue(String s,int max){return s==null?"":s.substring(0,Math.min(max,s.length())).trim();}
    private void readBulkContacts(){
        final JavaScriptReplyProxy p=bulkContactReply;
        if(p==null)return;
        new Thread(()->{
            try{
                final String phone=android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_ITEM_TYPE;
                final String email=android.provider.ContactsContract.CommonDataKinds.Email.CONTENT_ITEM_TYPE;
                final String org=android.provider.ContactsContract.CommonDataKinds.Organization.CONTENT_ITEM_TYPE;
                final String structuredName=android.provider.ContactsContract.CommonDataKinds.StructuredName.CONTENT_ITEM_TYPE;
                final android.net.Uri uri=android.provider.ContactsContract.Data.CONTENT_URI;
                final String[] fields={"contact_id","display_name","mimetype","data1"};
                final LinkedHashMap<Long,ContactRow> rows=new LinkedHashMap<>();
                try(Cursor c=getContentResolver().query(uri,fields,"mimetype IN (?,?,?,?)",new String[]{phone,email,org,structuredName},null)){
                    if(c==null)throw new IOException("دفترچه تلفن در دسترس نیست");
                    int read=0;while(c.moveToNext()){
                        if(++read>50000)throw new IOException("دفترچه بسیار بزرگ است؛ آن را به چند فایل vCard صادر کنید");
                        long key=c.getLong(0);ContactRow r=rows.get(key);if(r==null){r=new ContactRow();rows.put(key,r);}
                        String name=contactValue(c.getString(1),200),mime=c.getString(2),data=contactValue(c.getString(3),200);
                        if(!name.isEmpty())r.name=name;
                        if(phone.equals(mime)&&!data.isEmpty())r.phones.add(data);
                        else if(email.equals(mime)&&r.email.isEmpty())r.email=data;
                        else if(org.equals(mime)&&r.company.isEmpty())r.company=data;
                    }
                }
                org.json.JSONArray result=new org.json.JSONArray();
                for(ContactRow r:rows.values()){
                    if(r.phones.isEmpty())r.phones.add("");
                    for(String ph:r.phones){
                        if(result.length()>=12000)throw new IOException("دفترچه بسیار بزرگ است؛ فایل vCard را در چند بخش وارد کنید");
                        JSONObject item=new JSONObject();item.put("name",r.name);item.put("phone",ph);item.put("email",r.email);item.put("company",r.company);result.put(item);
                    }
                }
                if(result.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8).length>750000)
                    throw new IOException("حجم دفترچه زیاد است؛ برای وارد کردن کامل، فایل vCard را در چند بخش وارد کنید");
                runOnUiThread(()->{if(bulkContactReply==p)finishBulkContacts(result,"");});
            }catch(Exception e){runOnUiThread(()->{if(bulkContactReply==p)finishBulkContacts(null,e instanceof IOException?e.getMessage():"خواندن دفترچه ممکن نشد؛ مجوز مخاطبین را بررسی کنید");});}
        },"BanagarContactsReader").start();
    }

    private final Object migrationLock = new Object();
    private static final long MAX_MODEL_BYTES = 250L * 1024 * 1024;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        File[] oldMigration=getCacheDir().listFiles((dir,name)->name.startsWith("banagar-backup-")&&name.endsWith(".tmp"));
        if(oldMigration!=null)for(File f:oldMigration)f.delete();
        web = new WebView(this);
        // Insets handled by platform APIs: avoid requiring a newer AndroidX Core.
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                android.view.View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                android.view.View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                android.view.View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
            getWindow().setStatusBarColor(android.graphics.Color.TRANSPARENT);
            getWindow().setNavigationBarColor(android.graphics.Color.TRANSPARENT);
        }
        getWindow().setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        android.widget.FrameLayout surface=new android.widget.FrameLayout(this);
        surface.setBackgroundColor(android.graphics.Color.rgb(13,21,28));
        surface.addView(web,new android.widget.FrameLayout.LayoutParams(-1,-1));
        setContentView(surface);
        surface.setOnApplyWindowInsetsListener((view,insets)->{
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout());
                android.graphics.Insets ime=insets.getInsets(android.view.WindowInsets.Type.ime());
                view.setPadding(bars.left,bars.top,bars.right,Math.max(bars.bottom,ime.bottom));
                return android.view.WindowInsets.CONSUMED;
            }
            int left=insets.getSystemWindowInsetLeft(),top=insets.getSystemWindowInsetTop();
            int right=insets.getSystemWindowInsetRight(),bottom=insets.getSystemWindowInsetBottom();
            if (Build.VERSION.SDK_INT >= 28 && insets.getDisplayCutout()!=null) {
                android.view.DisplayCutout c=insets.getDisplayCutout();
                left=Math.max(left,c.getSafeInsetLeft());top=Math.max(top,c.getSafeInsetTop());
                right=Math.max(right,c.getSafeInsetRight());bottom=Math.max(bottom,c.getSafeInsetBottom());
            }
            view.setPadding(left,top,right,bottom);
            return insets.consumeSystemWindowInsets();
        });
        surface.requestApplyInsets();
        if (Build.VERSION.SDK_INT >= 30 && getWindow().getInsetsController()!=null) {
            getWindow().getInsetsController().setSystemBarsAppearance(0,
                android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS |
                android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }
        qaBuild = (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        updater=new BanagarUpdater(this,qaBuild);
        documentShare=new BanagarDocumentShare(this);
        biometric=new BanagarBiometric(this);
        publicSite=new BanagarPublicSite(this);
        notifications=new BanagarNotifications(this);
        hadiLibrary=new HadiLibrary(this,qaBuild);
        // The WebView runs the exact bundled shell, not a different main-branch web release.
        final WebViewAssetLoader.AssetsPathHandler assets = new WebViewAssetLoader.AssetsPathHandler(this);
        shellLoader = new WebViewAssetLoader.Builder().setDomain("spbconex-sketch.github.io")
            .addPathHandler("/banagar_app3/", path -> {
                if (path == null || path.isEmpty()) path = "index.html";
                if (!path.matches("[A-Za-z0-9._-]+") || path.contains("..")) return denied();
                WebResourceResponse r = assets.handle("web/" + path);
                return r == null ? denied() : r;
            }).build();
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    String[] resources = request.getResources();
                    Uri origin = request.getOrigin();
                    boolean trusted = origin != null && "https".equals(origin.getScheme())
                        && "spbconex-sketch.github.io".equals(origin.getHost())
                        && origin.getPort() == -1 && PAGE.equals(web.getUrl());
                    if (!trusted || resources.length != 1
                        || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resources[0]) || closed) {
                        request.deny(); return;
                    }
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); return;
                    }
                    if (pendingGrokMic != null) { request.deny(); return; }
                    pendingGrokMic = request;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQUEST_GROK_MIC);
                });
            }

            @Override public void onPermissionRequestCanceled(PermissionRequest request) {
                runOnUiThread(() -> { if (pendingGrokMic == request) pendingGrokMic = null; });
            }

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
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri uri=req.getUrl();
                if (!"https".equals(uri.getScheme()) || !"spbconex-sketch.github.io".equals(uri.getHost())) return qaBuild ? denied() : null;
                if (!"GET".equals(req.getMethod())) return denied();
                String path=uri.getPath();
                if (path!=null && path.startsWith(MIGRATION_PATH))
                    return serveMigration(path.substring(MIGRATION_PATH.length()));
                WebResourceResponse local=shellLoader.shouldInterceptRequest(uri);
                return local != null ? local : denied();
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                return shouldOverrideUrlLoading(w, request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, String url) {
                if (url != null && url.startsWith(ORIGIN + "/banagar_app3/")) return false;
                if (url != null && (url.startsWith("https://") || url.startsWith("http://"))) {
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
        web.loadUrl(PAGE);
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::appBack);
        }
    }

    private boolean backPending;
    private void appBack() {
        if (closed || backPending || web == null) return;
        backPending = true;
        web.evaluateJavascript("(function(){try{return !!(window.bnNativeBack17418 && window.bnNativeBack17418())}catch(e){return false}})()", result -> {
            backPending = false;
            if (!closed && !"true".equals(result)) moveTaskToBack(true);
        });
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        appBack();
    }

    private void handle(String data, JavaScriptReplyProxy proxy) {
        if (data == null || data.length() > 185000) return;
        try {
            JSONObject request = new JSONObject(data);
            String action = request.getString("action");
            if(data.length()>16000 && !"docShareChunk".equals(action))return;
            if(hadiLibrary.handle(action,request,proxy))return;
            if("hadiListContacts".equals(action)){beginBulkContacts(proxy,request.optString("requestId"));return;}
            if("hadiPickContact".equals(action)){
                String id=request.optString("requestId");if(contactReply!=null){contactResult(proxy,id,false,"","","انتخاب قبلی هنوز باز است");return;}
                contactReply=proxy;contactRequestId=id;
                try{startActivityForResult(new Intent(Intent.ACTION_PICK,android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI),PICK_CONTACT);}
                catch(Exception e){contactReply=null;contactResult(proxy,id,false,"","","انتخابگر دفترچه تلفن در دسترس نیست");}return;
            }
            if("hadiSaveContact".equals(action)){
                String id=request.optString("requestId"),name=request.optString("name"),phone=request.optString("phone");
                if(name.length()>200||phone.length()>100||phone.trim().isEmpty()){contactResult(proxy,id,false,"","","شماره نامعتبر است");return;}
                try{Intent i=new Intent(Intent.ACTION_INSERT).setType(android.provider.ContactsContract.Contacts.CONTENT_TYPE).putExtra(android.provider.ContactsContract.Intents.Insert.NAME,name).putExtra(android.provider.ContactsContract.Intents.Insert.PHONE,phone);startActivity(i);contactResult(proxy,id,true,"","","");}
                catch(Exception e){contactResult(proxy,id,false,"","","ویرایشگر مخاطبین در دسترس نیست");}return;
            }
            if(notifications.handle(action,request,proxy)||documentShare.handle(action,request,proxy)||biometric.handle(action,request,proxy)||publicSite.handle(action,request,proxy))return;
            if ("capabilities".equals(action)) {
                JSONObject out = new JSONObject();
                out.put("type","amirCapabilities");
                out.put("apiVersion",1);
                out.put("nativeBridge",true);
                out.put("documentShare",true);
                out.put("rawFileShare",true);
                out.put("nativeNotifications",true);
                out.put("nativeContacts",true);
                out.put("hadiLibrary",!qaBuild);
                out.put("notificationGranted",BanagarNotifications.permitted(this));
                out.put("publicSiteRead",true);
                out.put("persianTts",AmirEngine.isVerified());
                out.put("ttsBundled",true);
                out.put("ttsSynthesisSucceeded",AmirEngine.isVerified());
                out.put("ttsDeviceTested",false);
                out.put("persianStt",SpeechRecognizer.isRecognitionAvailable(this));
                out.put("offlineAmirInference",AmirEngine.isVerified());
                out.put("offlineSttVerified",false);
                out.put("offlineLanguageModel",false);
                out.put("systemTtsService",true);
                out.put("systemTtsDeviceTested",false);
                out.put("modelImport",true);
                out.put("migrationBackup",true);
                out.put("bundledShell",true);
                out.put("nativeUpdater",!qaBuild);
                out.put("qaBuild",qaBuild);
                proxy.postMessage(out.toString());
                return;
            }
            if ("updateStatus".equals(action)) { proxy.postMessage(updater.status().toString()); return; }
            if ("updateCheck".equals(action)) { updater.check(request.optBoolean("manual",false),o->proxy.postMessage(o.toString())); return; }
            if ("updateDownload".equals(action)) { updater.download(o->proxy.postMessage(o.toString())); return; }
            if ("updateInstall".equals(action)) { updater.install(o->proxy.postMessage(o.toString())); return; }
            if ("updateCancel".equals(action)) { updater.cancel(); return; }
            if ("stop".equals(action)) { stopSpeech(); cancelListening(); return; }
            if ("migrationBackup".equals(action)) {
                if (qaBuild) { migrationResult(proxy,false,null,"نسخه QA فقط برای داده نمونه است؛ فایل واقعی را وارد نکنید"); return; }
                if (migrationReply!=null) { migrationResult(proxy,false,null,"درخواست انتخاب فایل هنوز باز است"); return; }
                migrationReply=proxy;
                try {
                    Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    pick.addCategory(Intent.CATEGORY_OPENABLE);
                    pick.setType("*/*");
                    startActivityForResult(pick,PICK_MIGRATION);
                } catch (Exception e) {
                    migrationReply=null;
                    migrationResult(proxy,false,null,"انتخاب فایل پشتیبان در دسترس نیست");
                }
                return;
            }
            if ("listen".equals(action)) { cancelListening(); listenReply = proxy; startListening(); return; }
            if ("importAmirModel".equals(action)) {
                if (importReply != null) { modelReply(proxy,"busy","انتخاب مدل قبلی هنوز پایان نیافته است"); return; }
                importReply = proxy;
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("*/*");
                startActivityForResult(pick, PICK_MODEL);
                return;
            }
            if ("amirModelStatus".equals(action)) {
                modelReply(proxy, AmirEngine.isVerified() ? "ready" : "status", "مدل گفتار هادی همراه APK است؛ " + (AmirEngine.isVerified() ? "تولید صوت انجام شده است." : "برای اعتبارسنجی، صدا را آزمایش کنید.") + "\n" + getPreferences(MODE_PRIVATE).getString("amir_model_info", "هیچ فایل واردشده‌ای ثبت نشده است"));
                return;
            }
            if ("approveAmirModel".equals(action)) {
                modelReply(proxy, "not_ready", "فایل ذخیره شده است؛ فعال‌سازی موتور هادی نیازمند مفسر مدل سازگار و آزمون خروجی صوتی است. تأیید فایل به معنی فعال‌شدن موتور نیست.");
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
            if (text.trim().isEmpty() || text.length() > 3500) {
                finishSpeech(id, "طول متن برای پخش مناسب نیست"); return;
            }
            speakAmir(text,id,(float)Math.max(0.85,Math.min(1.15,request.optDouble("rate",1.0))));
        } catch (org.json.JSONException ignored) {}
    }


    private void speakAmir(String text,String id,float rate) {
        final long token = speechGeneration;
        voiceWorker.execute(() -> {
            if (token != speechGeneration || closed) return;
            android.media.AudioTrack track = null;
            try {
                final int sampleRate=22050;
                int minimum=android.media.AudioTrack.getMinBufferSize(sampleRate,android.media.AudioFormat.CHANNEL_OUT_MONO,android.media.AudioFormat.ENCODING_PCM_16BIT);
                if(minimum<=0)throw new IOException("Audio buffer unavailable");
                // A bounded ~1.5s buffer allows the following phrase to be inferred during playback.
                track=new android.media.AudioTrack.Builder()
                    .setAudioAttributes(new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_MEDIA).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SPEECH).build())
                    .setAudioFormat(new android.media.AudioFormat.Builder().setEncoding(android.media.AudioFormat.ENCODING_PCM_16BIT).setSampleRate(sampleRate).setChannelMask(android.media.AudioFormat.CHANNEL_OUT_MONO).build())
                    .setBufferSizeInBytes(Math.max(minimum*2,sampleRate*3))
                    .setTransferMode(android.media.AudioTrack.MODE_STREAM).build();
                if(track.getState()!=android.media.AudioTrack.STATE_INITIALIZED)throw new IOException("Audio track unavailable");
                final android.media.AudioTrack playback=track;
                activeSpeechTrack=playback;
                final long[] frames={0};final boolean[] started={false};
                final short[] buffer=new short[1024];
                AmirEngine.Cancel cancel=()->closed||token!=speechGeneration||Thread.currentThread().isInterrupted();
                AmirEngine.stream(this,text,rate,cancel,(samples,pause)->{
                    if(cancel.cancelled())throw new IOException("Speech stopped");
                    if(!started[0]){playback.play();started[0]=true;}
                    int total=samples.length+pause;
                    for(int offset=0;offset<total;){
                        if(cancel.cancelled())throw new IOException("Speech stopped");
                        int count=Math.min(buffer.length,total-offset);
                        for(int i=0;i<count;i++){int at=offset+i;buffer[i]=at<samples.length?(short)Math.round(Math.max(-1f,Math.min(1f,samples[at]))*32767):0;}
                        int written=playback.write(buffer,0,count,android.media.AudioTrack.WRITE_NON_BLOCKING);
                        if(written<0)throw new IOException("Audio write failed");
                        if(written==0){android.os.SystemClock.sleep(8);continue;}
                        offset+=written;frames[0]+=written;
                    }
                });
                // A response finishes only when the final buffered frames have actually played.
                long deadline=android.os.SystemClock.elapsedRealtime()+5000;
                while(!cancel.cancelled()&&(playback.getPlaybackHeadPosition() & 0xffffffffL)<frames[0]){
                    if(android.os.SystemClock.elapsedRealtime()>deadline)throw new IOException("Audio playback timed out");
                    Thread.sleep(25);
                }
                if(!cancel.cancelled())runOnUiThread(()->{if(token==speechGeneration)finishSpeech(id,"");});
            }catch(Exception|LinkageError e){
                runOnUiThread(()->{if(!closed&&token==speechGeneration)finishSpeech(id,"آماده‌سازی یا پخش موتور آفلاین هادی ناموفق بود");});
            }finally{
                if(track!=null){if(activeSpeechTrack==track)activeSpeechTrack=null;try{track.pause();track.flush();}catch(Exception ignored){}track.release();}
            }
        });
    }
    private void cancelListening() {
        listenGeneration++;
        listenReply = null;
        if (speechRecognizer != null) { speechRecognizer.destroy(); speechRecognizer = null; }
    }
    private void sendTranscript(String transcript, String error) {
        if (closed || listenReply == null) return;
        try {
            JSONObject msg = new JSONObject();
            msg.put("type", "speechResult");
            msg.put("transcript", transcript);
            msg.put("error", error);
            JavaScriptReplyProxy target = listenReply;
            listenReply = null;
            target.postMessage(msg.toString());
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
            final long token = ++listenGeneration;
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) {}
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float rmsdB) {}
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() {}
                @Override public void onError(int error) {
                    if (token != listenGeneration) return;
                    String explanation;
                    switch(error){
                        case SpeechRecognizer.ERROR_NO_MATCH: explanation="گفتار تشخیص داده نشد (۷). پس از شنیدن علامت شروع، واضح و نزدیک میکروفون فارسی صحبت کنید؛ می‌توانید پرسش را تایپ کنید.";break;
                        case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: explanation="صدایی دریافت نشد؛ دوباره پرسش صوتی را بزنید.";break;
                        case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: explanation="مجوز میکروفون را در تنظیمات برنامه فعال کنید.";break;
                        case SpeechRecognizer.ERROR_NETWORK:case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: explanation="سرویس تشخیص گفتار به شبکه دسترسی ندارد؛ اتصال را بررسی کنید یا تایپ کنید.";break;
                        case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: explanation="سرویس گفتار مشغول است؛ چند لحظه بعد دوباره امتحان کنید.";break;
                        default: explanation="تشخیص گفتار در دسترس نیست ("+error+")؛ پرسش را تایپ کنید یا سرویس گفتار فارسی گوشی را بررسی کنید.";
                    }
                    sendTranscript("",explanation);
                }
                @Override public void onResults(Bundle results) {
                    if (token != listenGeneration) return;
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
            intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
            speechRecognizer.startListening(intent);
        } catch (Exception e) { sendTranscript("", "شروع میکروفن ناموفق بود: " + e.getMessage()); }
    }
    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQUEST_GROK_MIC) {
            PermissionRequest request = pendingGrokMic; pendingGrokMic = null;
            if (request != null) {
                if (!closed && PAGE.equals(web.getUrl()) && results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
                    request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else request.deny();
            }
            return;
        }
        if(requestCode==REQUEST_CONTACTS_BULK){if(bulkContactReply!=null){if(results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED)readBulkContacts();else finishBulkContacts(null,"مجوز خواندن مخاطبین داده نشد");}return;}
        if (requestCode == BanagarNotifications.REQUEST_NOTIFICATION) { notifications.permissionResult(); return; }
        if (requestCode == REQUEST_MIC && listenReply != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) startListening();
            else sendTranscript("", "مجوز میکروفن داده نشد؛ از تنظیمات برنامه آن را فعال کنید");
        }
    }

    private void modelReply(JavaScriptReplyProxy proxy, String status, String message) {
        if (proxy == null || closed) return;
        try { JSONObject o = new JSONObject(); o.put("type","amirModel"); o.put("status",status); o.put("message",message); proxy.postMessage(o.toString()); }
        catch (Exception ignored) {}
    }
    private static WebResourceResponse denied() {
        return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",
            Collections.singletonMap("Cache-Control","no-store"),new ByteArrayInputStream(new byte[0]));
    }
    private void clearMigration() {
        synchronized(migrationLock) {
            migrationToken=null;
            if(migrationFile!=null){migrationFile.delete();migrationFile=null;}
        }
    }
    private WebResourceResponse serveMigration(String token) {
        synchronized(migrationLock) {
            if(migrationFile==null || migrationToken==null || !migrationToken.equals(token))return denied();
            final File selected=migrationFile;
            migrationFile=null;migrationToken=null;
            try {
                InputStream stream=new FilterInputStream(new FileInputStream(selected)){
                    @Override public void close() throws IOException {try{super.close();}finally{selected.delete();}}
                };
                Map<String,String> headers=new HashMap<>();
                headers.put("Cache-Control","no-store");headers.put("X-Content-Type-Options","nosniff");
                return new WebResourceResponse("application/json","UTF-8",200,"OK",headers,stream);
            } catch(IOException e){selected.delete();return denied();}
        }
    }
    private void migrationResult(JavaScriptReplyProxy proxy, boolean ok, String url, String error) {
        if(proxy==null||closed)return;
        try{
            JSONObject response=new JSONObject();
            response.put("type","migrationBackup");response.put("ok",ok);
            if(url!=null)response.put("url",url);else response.put("error",error);
            proxy.postMessage(response.toString());
        }catch(Exception ignored){}
    }
    private void stageBackup(Uri uri,JavaScriptReplyProxy proxy) {
        new Thread(()->{
            File staged=null;
            try{
                String name=null;
                try(Cursor c=getContentResolver().query(uri,null,null,null,null)){
                    if(c!=null&&c.moveToFirst()){int i=c.getColumnIndex(OpenableColumns.DISPLAY_NAME);if(i>=0)name=c.getString(i);}
                }
                if(name==null||!name.toLowerCase(Locale.ROOT).matches(".*\\.(banagar|json)"))throw new IOException("فقط فایل پشتیبان بناگر یا JSON انتخاب شود");
                staged=File.createTempFile("banagar-backup-",".tmp",getCacheDir());
                long total=0;
                try(InputStream in=getContentResolver().openInputStream(uri);OutputStream out=new FileOutputStream(staged)){
                    if(in==null)throw new IOException("خواندن فایل ممکن نیست");
                    byte[] b=new byte[65536];int n;
                    while((n=in.read(b))!=-1){total+=n;if(total>MAX_BACKUP_BYTES)throw new IOException("بکاپ بزرگ‌تر از ۱۲۸ مگابایت است");out.write(b,0,n);}
                }
                if(total==0)throw new IOException("فایل خالی است");
                final File f=staged;final String token=UUID.randomUUID().toString();
                runOnUiThread(()->{
                    migrationReply=null;
                    if(closed){f.delete();return;}
                    clearMigration();
                    synchronized(migrationLock){migrationFile=f;migrationToken=token;}
                    migrationResult(proxy,true,ORIGIN+MIGRATION_PATH+token,null);
                    web.postDelayed(()->{synchronized(migrationLock){if(token.equals(migrationToken))clearMigration();}},180000);
                });
            }catch(Exception e){
                if(staged!=null)staged.delete();
                final String message=e.getMessage();
                runOnUiThread(()->{migrationReply=null;migrationResult(proxy,false,null,message==null?"خواندن پشتیبان ناموفق بود":message);});
            }
        },"BanagarBackupReader").start();
    }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==PICK_CONTACT){
            JavaScriptReplyProxy proxy=contactReply;String id=contactRequestId;contactReply=null;contactRequestId=null;
            if(resultCode!=RESULT_OK||data==null||data.getData()==null){contactResult(proxy,id,false,"","","انتخاب لغو شد");return;}
            String[] fields={android.provider.ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER};
            try(Cursor c=getContentResolver().query(data.getData(),fields,null,null,null)){
                if(c!=null&&c.moveToFirst()){String name=c.getString(0),phone=c.getString(1);if(phone==null||phone.trim().isEmpty())throw new IOException();contactResult(proxy,id,true,name==null?"":name,phone,"");}
                else contactResult(proxy,id,false,"","","شماره پیدا نشد");
            }catch(Exception e){contactResult(proxy,id,false,"","","خواندن مخاطب انتخاب‌شده ممکن نشد");}
            return;
        }
        if(documentShare!=null&&documentShare.saveResult(requestCode,resultCode,data))return;
        if(requestCode==PICK_MIGRATION){
            JavaScriptReplyProxy proxy=migrationReply;
            if(resultCode!=RESULT_OK||data==null||data.getData()==null){migrationReply=null;migrationResult(proxy,false,null,"انتخاب فایل لغو شد");}
            else stageBackup(data.getData(),proxy);
            return;
        }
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
            File staged = new File(getFilesDir(),"amir-model-pending-"+UUID.randomUUID()+".tmp");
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
                File dest=new File(getFilesDir(),"amir-model-pending-"+UUID.randomUUID()+".data");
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
        speechGeneration++;
        android.media.AudioTrack track=activeSpeechTrack;
        if(track!=null)try{track.pause();track.flush();}catch(Exception ignored){}
        if (current != null) { finishSpeech(current, "متوقف شد"); }
    }
    @Override protected void onStop() { if (pendingGrokMic != null) { pendingGrokMic.deny(); pendingGrokMic = null; } stopSpeech(); cancelListening(); super.onStop(); }
    @Override protected void onDestroy() {
        closed = true;
        if (speechRecognizer != null) { speechRecognizer.destroy(); speechRecognizer = null; }
        if (fileChooserCallback != null) { fileChooserCallback.onReceiveValue(null); fileChooserCallback = null; }
        stopSpeech();
        clearMigration();
        voiceWorker.shutdownNow();
        worker.shutdownNow();
        if(updater!=null)updater.close();
        if(documentShare!=null)documentShare.close();
        if(biometric!=null)biometric.close();
        if(publicSite!=null)publicSite.close();
        if(notifications!=null)notifications.close();
        if(hadiLibrary!=null)hadiLibrary.close();
        web.destroy();
        super.onDestroy();
    }
}
