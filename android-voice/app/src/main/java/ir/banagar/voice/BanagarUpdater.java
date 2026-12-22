package ir.banagar.voice;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;

/** One authenticated-by-APK-signature channel. No user token, writable URL or silent install. */
final class BanagarUpdater {
    static final String PACKAGE = "ir.banagar.automation";
    static final String PIN = "2abf90185ef04ce351cad285a6f47616e9404cb0429cbb8a80d80e0bcffd1dd2";
    static final String BASE = "https://github.com/spbconex-sketch/banagar_app3/releases/download/";
    static final String LIST = "https://api.github.com/repos/spbconex-sketch/banagar_app3/releases?per_page=50";
    private static final long MAX = 300L*1024*1024;
    private static final String TAG_PREFIX = "banagar-android-v";
    private final Activity host;
    private final boolean qa;
    private final ExecutorService work = Executors.newSingleThreadExecutor();
    private final File folder;
    private volatile boolean closed, cancelled;
    private volatile String state="idle", message="نسخه‌های امضاشده از گیت‌هاب بررسی می‌شوند.";
    private volatile int progress;
    private volatile Candidate candidate;
    private volatile File ready;
    private volatile long lastCheck;
    interface Reply { void send(JSONObject result); }
    private static final class Candidate {
        final String version, hash, notes, link;
        final long code, size;
        Candidate(String v,long c,long n,String h,String note,String link){version=v;code=c;size=n;hash=h;notes=note;this.link=link;}
    }
    BanagarUpdater(Activity a, boolean qa) {
        host=a;this.qa=qa;folder=new File(a.getCacheDir(),"banagar-updates");folder.mkdirs();
        File[] old=folder.listFiles((d,n)->n.endsWith(".part"));
        if(old!=null)for(File f:old)f.delete();
    }
    private PackageInfo installed() throws Exception {return host.getPackageManager().getPackageInfo(host.getPackageName(),signatureFlag());}
    private static int signatureFlag(){return Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;}
    private static long code(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
    private static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte x:b)s.append(String.format(Locale.ROOT,"%02x",x&255));return s.toString();}
    private static String cert(PackageInfo p)throws Exception{
        Signature[] sig=Build.VERSION.SDK_INT>=28?(p.signingInfo==null?null:p.signingInfo.getApkContentsSigners()):p.signatures;
        if(sig==null||sig.length!=1)throw new IOException("گواهی APK معتبر نیست");
        return hex(MessageDigest.getInstance("SHA-256").digest(sig[0].toByteArray()));
    }
    private boolean eligible() {
        try{return !qa&&PACKAGE.equals(host.getPackageName())&&PIN.equals(cert(installed()));}catch(Exception e){return false;}
    }
    synchronized JSONObject status() {
        JSONObject o=new JSONObject();
        try {
            o.put("type","androidUpdate");o.put("state",qa?"blocked":state);o.put("message",qa?"به‌روزرسانی روی نسخه QA غیرفعال است.":message);
            o.put("progress",progress);o.put("ok",!qa&&!"error".equals(state));
            o.put("current",installed().versionName);o.put("currentCode",code(installed()));
            Candidate c=candidate;
            if(c!=null){o.put("version",c.version);o.put("size",c.size);o.put("notes",c.notes);o.put("versionCode",c.code);}
        }catch(Exception ignored){}
        return o;
    }
    private void answer(Reply r){if(!closed)host.runOnUiThread(()->{if(!closed)r.send(status());});}
    private void fail(String m){state="error";message=m;progress=0;}
    private boolean busy(){return "checking".equals(state)||"downloading".equals(state)||"verifying".equals(state);}
    synchronized void check(boolean manual,Reply r) {
        if(!eligible()){state="blocked";message="فقط بناگر یکپارچه با کلید دائمی امکان به‌روزرسانی دارد.";answer(r);return;}
        if(busy()||(!manual&&System.currentTimeMillis()-lastCheck<("error".equals(state)?30*1000L:30*60*1000L))){answer(r);return;}
        if("ready".equals(state)&&ready!=null&&ready.isFile()){answer(r);return;}
        state="checking";message="در حال بررسی نسخه‌های امضاشده…";progress=0;lastCheck=System.currentTimeMillis();
        work.execute(()->{
            try{
                PackageInfo p=installed();
                JSONArray releases=new JSONArray(read(LIST,512*1024));
                String best=null; JSONObject rel=null;
                for(int i=0;i<releases.length();i++){
                    JSONObject item=releases.optJSONObject(i);if(item==null||item.optBoolean("draft",true))continue;
                    String tag=item.optString("tag_name"),v=tag.startsWith(TAG_PREFIX)?tag.substring(TAG_PREFIX.length()):"";
                    if(!v.matches("[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}")||compare(v,p.versionName)<=0)continue;
                    if(best==null||compare(v,best)>0){best=v;rel=item;}
                }
                if(rel==null){candidate=null;state="current";message="بناگر به‌روز است؛ نسخهٔ جدیدتری در کانال امضاشده منتشر نشده است.";answer(r);return;}
                String tag=TAG_PREFIX+best, apk="Banagar-Automation-"+best+".apk";
                JSONArray assets=rel.optJSONArray("assets");if(assets==null)throw new IOException();
                boolean mf=false, av=false;
                for(int i=0;i<assets.length();i++){JSONObject a=assets.optJSONObject(i);if(a==null||!"uploaded".equals(a.optString("state")))continue;String n=a.optString("name");if(n.equals("android-update.json"))mf=true;if(n.equals(apk))av=true;}
                if(!mf||!av)throw new IOException("فایل‌های انتشار کامل نیستند");
                JSONObject m=new JSONObject(read(BASE+tag+"/android-update.json",32*1024));
                String sha=m.optString("sha256");long size=m.optLong("size",-1),newCode=m.optLong("versionCode",-1);
                if(m.optInt("schema")!=1||!"banagar-android".equals(m.optString("channel"))||!PACKAGE.equals(m.optString("package"))||!PIN.equals(m.optString("certificate_sha256"))||!best.equals(m.optString("version"))||!apk.equals(m.optString("apk"))||newCode<=code(p)||newCode>Integer.MAX_VALUE||size<1024*1024||size>MAX||!sha.matches("[0-9a-f]{64}"))throw new IOException("مشخصات به‌روزرسانی معتبر نیست");
                String notes=m.optString("notes","").trim();
                candidate=new Candidate(best,newCode,size,sha,notes.substring(0,Math.min(1500,notes.length())),BASE+tag+"/"+apk);
                state="available";message="نسخهٔ "+best+" آماده دریافت است. نصب فقط با تأیید شما انجام می‌شود.";
            }catch(Exception e){candidate=null;fail("بررسی نسخه ممکن نشد؛ اتصال اینترنت یا کامل بودن فایل انتشار را بررسی کنید.");}
            answer(r);
        });
    }
    static int compare(String a,String b) {
        if(a==null||b==null||!a.matches("[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}")||!b.matches("[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}"))return -1;
        String[] x=a.split("\\."),y=b.split("\\.");for(int i=0;i<3;i++){int c=Integer.compare(Integer.parseInt(x[i]),Integer.parseInt(y[i]));if(c!=0)return c;}return 0;
    }
    private static boolean allowed(URL u){
        String h=u.getHost();
        return "https".equals(u.getProtocol())&&u.getUserInfo()==null&&(u.getPort()==-1||u.getPort()==443)&&
            ("api.github.com".equals(h)||"github.com".equals(h)||"release-assets.githubusercontent.com".equals(h)||"objects.githubusercontent.com".equals(h)||"github-releases.githubusercontent.com".equals(h));
    }
    private static HttpsURLConnection connect(String link)throws Exception{
        URL u=new URL(link);
        for(int i=0;i<6;i++){
            if(!allowed(u))throw new IOException("redirect refused");
            HttpsURLConnection c=(HttpsURLConnection)u.openConnection();
            c.setInstanceFollowRedirects(false);c.setConnectTimeout(20000);c.setReadTimeout(30000);c.setUseCaches(false);
            c.setRequestProperty("User-Agent","Banagar-Android-Updater/1");c.setRequestProperty("Accept","application/vnd.github+json, application/octet-stream, */*");
            int s=c.getResponseCode();
            if(s==200)return c;
            String next=c.getHeaderField("Location");c.disconnect();
            if((s==301||s==302||s==303||s==307||s==308)&&next!=null){u=new URL(u,next);continue;}
            throw new IOException("HTTP "+s);
        }
        throw new IOException("too many redirects");
    }
    private static String read(String url,int max)throws Exception {
        HttpsURLConnection c=connect(url);
        try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int n;while((n=in.read(buf))!=-1){if(out.size()+n>max)throw new IOException("response too large");out.write(buf,0,n);}return out.toString("UTF-8");
        }finally{c.disconnect();}
    }
    synchronized void download(Reply r){
        if(!eligible()||busy()||candidate==null||!"available".equals(state)){answer(r);return;}
        Candidate c=candidate;
        new android.app.AlertDialog.Builder(host).setTitle("دریافت بناگر "+c.version)
            .setMessage("حجم تقریبی "+((c.size+1048575)/1048576)+" مگابایت. فقط فایل APK امضاشده دریافت می‌شود؛ داده‌های شما ارسال یا حذف نمی‌شوند.")
            .setNegativeButton("لغو",(d,w)->answer(r)).setPositiveButton("دریافت",(d,w)->begin(c,r)).setOnCancelListener(d->answer(r)).show();
    }
    private synchronized void begin(Candidate c,Reply r){
        if(busy()||candidate!=c||closed){answer(r);return;}
        cancelled=false;state="downloading";message="در حال دریافت APK…";progress=0;answer(r);
        work.execute(()->{
            File part=new File(folder,"download.part");File dest=new File(folder,"Banagar-Automation-"+c.version+".apk");
            try{
                if(folder.getUsableSpace()<c.size*2)throw new IOException("فضای کافی نیست");
                HttpsURLConnection conn=connect(c.link);
                MessageDigest hash=MessageDigest.getInstance("SHA-256");
                long received=0;
                try(InputStream in=conn.getInputStream();FileOutputStream out=new FileOutputStream(part)){
                    byte[] buf=new byte[65536];int n;
                    while((n=in.read(buf))!=-1){
                        if(closed||cancelled)throw new InterruptedIOException();
                        received+=n;if(received>c.size||received>MAX)throw new IOException("اندازه فایل معتبر نیست");
                        out.write(buf,0,n);hash.update(buf,0,n);progress=(int)(received*100/c.size);
                    }
                    out.getFD().sync();
                }finally{conn.disconnect();}
                if(received!=c.size||!c.hash.equals(hex(hash.digest())))throw new IOException("هش فایل مطابق نیست");
                state="verifying";message="در حال کنترل نسخه، شناسه و گواهی امضا…";
                if(cancelled||closed)throw new InterruptedIOException();
                if(dest.exists()&&!dest.delete())throw new IOException();
                if(!part.renameTo(dest))throw new IOException();
                try{checkArchive(dest,c);}catch(Exception ex){dest.delete();throw ex;}
                ready=dest;progress=100;state="ready";message="فایل و گواهی امضا تأیید شد. برای نصب روی دکمهٔ نصب بزنید.";
            }catch(Exception e){
                part.delete();
                if(cancelled||closed){state="available";message="دریافت متوقف شد.";}else{state="available";message="دریافت یا اعتبارسنجی ناموفق بود. دوباره تلاش کنید.";}
                progress=0;
            }
        });
    }
    private void checkArchive(File f,Candidate c)throws Exception {
        if(!eligible()||!f.isFile()||f.length()!=c.size)throw new IOException();
        PackageInfo apk=host.getPackageManager().getPackageArchiveInfo(f.getAbsolutePath(),signatureFlag());
        if(apk==null||!PACKAGE.equals(apk.packageName)||!c.version.equals(apk.versionName)||code(apk)!=c.code||code(apk)<=code(installed())||!PIN.equals(cert(apk))||!PIN.equals(cert(installed())))throw new IOException("APK package/signature/version mismatch");
    }
    void cancel(){cancelled=true;}
    synchronized void install(Reply r){
        if(!eligible()||!"ready".equals(state)||candidate==null||ready==null){answer(r);return;}
        if(Build.VERSION.SDK_INT>=26&&!host.getPackageManager().canRequestPackageInstalls()){
            message="پس از اجازهٔ نصب از این منبع، به بناگر برگردید و دوباره نصب را بزنید.";
            try{host.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+host.getPackageName())));}catch(Exception e){message="اجازه نصب را در تنظیمات برنامه بدهید.";}
            answer(r);return;
        }
        Candidate c=candidate;File file=ready;cancelled=false;state="verifying";message="بررسی مجدد APK قبل از نصب…";answer(r);
        work.execute(()->{
            try{
                MessageDigest hash=MessageDigest.getInstance("SHA-256");
                try(InputStream in=new FileInputStream(file)){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1){if(closed||cancelled)throw new IOException();hash.update(b,0,n);}}
                if(!c.hash.equals(hex(hash.digest())))throw new IOException();
                checkArchive(file,c);
                if(!closed)host.runOnUiThread(()->{
                    if(closed)return;
                    state="ready";message="برای تکمیل به‌روزرسانی، نصب را در پنجره اندروید تأیید کنید.";
                    try{
                        Uri uri=FileProvider.getUriForFile(host,host.getPackageName()+".updates",file);
                        Intent i=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,"application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        host.startActivity(i);
                    }catch(Exception e){message="باز شدن نصب‌کننده اندروید ممکن نشد؛ دوباره تلاش کنید.";}
                });
            }catch(Exception e){file.delete();ready=null;state="available";message="فایل معتبر نیست؛ دوباره دریافت کنید.";}
        });
    }
    void close(){closed=true;cancelled=true;work.shutdownNow();}
}

