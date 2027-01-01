package ir.banagar.voice;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.core.content.FileProvider;
import androidx.webkit.JavaScriptReplyProxy;
import org.json.*;
import java.io.*;
import java.net.URL;
import java.net.Socket;
import java.net.InetSocketAddress;
import java.util.regex.*;
import java.security.*;
import java.security.cert.X509Certificate;
import java.util.*;
import java.util.concurrent.*;
import javax.net.ssl.*;

/** Private LAN file cache, paired out of band to the Windows TLS certificate. */
final class HadiLibrary {
    private final Activity activity;
    private final boolean qa;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final File dir;
    private volatile Pair pair;
    private volatile Probe pendingProbe;
    private final java.util.concurrent.atomic.AtomicLong epoch=new java.util.concurrent.atomic.AtomicLong();
    private volatile HttpsURLConnection active;
    private static final long META_MAX=4L*1024*1024;
    private static final String HASH="[a-f0-9]{64}";
    HadiLibrary(Activity a,boolean qa){activity=a;this.qa=qa;dir=new File(a.getFilesDir(),"hadi-library");dir.mkdirs();}
    private static class Pair {final String ip,pin,token;final int port;Pair(JSONObject j)throws Exception{ip=j.getString("ip");pin=j.getString("pin");token=j.getString("token");port=j.getInt("port");if(!privateIP(ip)||port<1||port>65535||!pin.matches(HASH)||!token.matches(HASH))throw new IOException("کد اتصال نامعتبر است");}}
    static boolean privateIP(String ip){if(ip==null||!ip.matches("([0-9]{1,3}\\.){3}[0-9]{1,3}"))return false;String[] s=ip.split("\\.");int[] x=new int[4];for(int i=0;i<4;i++){x[i]=Integer.parseInt(s[i]);if(x[i]>255||!s[i].equals(""+x[i]))return false;}return x[0]==10||x[0]==192&&x[1]==168||x[0]==172&&x[1]>=16&&x[1]<=31;}
    private String ext(String mime)throws IOException{switch(mime){case "application/pdf":return ".pdf";case "image/jpeg":return ".jpg";case "image/png":return ".png";case "image/webp":return ".webp";case "application/vnd.banagar.catalog+json":return ".bnsales";case "application/vnd.banagar.dwg":return ".dwg";case "application/vnd.banagar.dxf":return ".dxf";default:throw new IOException("نوع سند مجاز نیست");}}
    private static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte x:b)s.append(String.format(Locale.ROOT,"%02x",x&255));return s.toString();}
    private static String digest(File f)throws Exception{MessageDigest d=MessageDigest.getInstance("SHA-256");try(InputStream in=new FileInputStream(f)){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)d.update(b,0,n);}return hex(d.digest());}
    private static final class Endpoint {
        final String ip; final int port;
        Endpoint(String address)throws IOException {
            Matcher m=Pattern.compile("^(?:https://)?([0-9.]+):([0-9]{1,5})/?$").matcher(address.trim());
            if(!m.matches())throw new IOException("نشانی را دقیقاً از ویندوز وارد کنید: https://192.168.x.x:port");
            ip=m.group(1);port=Integer.parseInt(m.group(2));
            if(!privateIP(ip)||port<1||port>65535)throw new IOException("فقط نشانی IPv4 خصوصی با درگاه معتبر پذیرفته می‌شود");
        }
    }
    private static final class Probe {
        final Endpoint endpoint; final String pin; final long expires;
        Probe(Endpoint e,String p){endpoint=e;pin=p;expires=System.currentTimeMillis()+120000;}
        String fingerprint(){return pin.substring(0,4)+"-"+pin.substring(4,8)+"-"+pin.substring(8,12)+"-"+pin.substring(12,16);}
    }
    // This first handshake carries no credentials or HTTP request. The user must compare its fingerprint with the Windows display.
    private Probe probe(Endpoint e)throws Exception {
        final String[] pin={null};
        SSLContext ssl=SSLContext.getInstance("TLS");
        X509TrustManager trust=new X509TrustManager(){
            public X509Certificate[] getAcceptedIssuers(){return new X509Certificate[0];}
            public void checkClientTrusted(X509Certificate[] chain,String auth)throws java.security.cert.CertificateException{throw new java.security.cert.CertificateException("Client cert not accepted");}
            public void checkServerTrusted(X509Certificate[] chain,String auth)throws java.security.cert.CertificateException{
                try {if(chain==null||chain.length!=1)throw new GeneralSecurityException();chain[0].checkValidity();pin[0]=hex(MessageDigest.getInstance("SHA-256").digest(chain[0].getEncoded()));}
                catch(Exception ex){throw new java.security.cert.CertificateException("Invalid BANAGAR certificate");}
            }
        };
        ssl.init(null,new TrustManager[]{trust},new SecureRandom());
        try(Socket raw=new Socket()){
            raw.connect(new InetSocketAddress(e.ip,e.port),12000);raw.setSoTimeout(12000);
            try(SSLSocket tls=(SSLSocket)ssl.getSocketFactory().createSocket(raw,e.ip,e.port,true)){tls.setSoTimeout(12000);tls.startHandshake();}
        }
        if(pin[0]==null||!pin[0].matches(HASH))throw new IOException("گواهی رایانه دریافت نشد");
        return new Probe(e,pin[0]);
    }
    private HttpsURLConnection connection(Pair p,String route)throws Exception{return connection(p.ip,p.port,p.pin,route,p.token);}
    private HttpsURLConnection connection(String ip,int port,String pin,String route,String token)throws Exception{
        SSLContext ssl=SSLContext.getInstance("TLS");
        X509TrustManager trust=new X509TrustManager(){
            public X509Certificate[] getAcceptedIssuers(){return new X509Certificate[0];}
            public void checkClientTrusted(X509Certificate[] chain,String auth)throws java.security.cert.CertificateException{throw new java.security.cert.CertificateException("Client cert not accepted");}
            public void checkServerTrusted(X509Certificate[] chain,String auth)throws java.security.cert.CertificateException{
                try{if(chain==null||chain.length!=1)throw new GeneralSecurityException();chain[0].checkValidity();String h=hex(MessageDigest.getInstance("SHA-256").digest(chain[0].getEncoded()));if(!MessageDigest.isEqual(h.getBytes("US-ASCII"),pin.getBytes("US-ASCII")))throw new GeneralSecurityException();}
                catch(Exception e){throw new java.security.cert.CertificateException("BANAGAR certificate pin mismatch");}
            }};
        ssl.init(null,new TrustManager[]{trust},new SecureRandom());
        HttpsURLConnection conn=(HttpsURLConnection)new URL("https://"+ip+":"+port+route).openConnection();
        conn.setSSLSocketFactory(ssl.getSocketFactory());
        // The exact numeric host and pinned certificate are both carried by the private pairing code.
        conn.setHostnameVerifier((host,session)->host.equals(ip));
        conn.setInstanceFollowRedirects(false);conn.setConnectTimeout(12000);conn.setReadTimeout(60000);
        if(token!=null)conn.setRequestProperty("Authorization","Bearer "+token);conn.setRequestMethod("GET");return conn;
    }
    private Pair pairShort(Probe p,String code,String fingerprint)throws Exception {
        if(p==null||System.currentTimeMillis()>p.expires||!p.fingerprint().equalsIgnoreCase(fingerprint))throw new IOException("تأیید هویت منقضی یا نامعتبر است؛ دوباره بررسی اتصال را بزنید");
        if(!code.matches("[0-9]{6}"))throw new IOException("کد اتصال باید شش رقم باشد");
        HttpsURLConnection conn=connection(p.endpoint.ip,p.endpoint.port,p.pin,"/v2/pair",null);active=conn;
        try {
            conn.setRequestMethod("POST");conn.setRequestProperty("X-Banagar-Pair-Code",code);conn.setFixedLengthStreamingMode(0);conn.setDoOutput(true);try(OutputStream out=conn.getOutputStream()){}
            int status=conn.getResponseCode();
            if(status==410)throw new IOException("کد منقضی یا مصرف شده است؛ در ویندوز کد جدید بسازید");
            if(status==401)throw new IOException("کد کوتاه اشتباه است؛ دوباره بررسی کنید");
            if(status!=200)throw new IOException("اتصال کوتاه ممکن نشد؛ نسخه ویندوز را بررسی کنید");
            JSONObject j=new JSONObject(read(conn.getInputStream(),4096));if(j.getInt("schema")!=2)throw new IOException("نسخه اتصال ناسازگار است");
            return new Pair(new JSONObject().put("ip",p.endpoint.ip).put("port",p.endpoint.port).put("pin",p.pin).put("token",j.getString("token")));
        }finally{conn.disconnect();active=null;}
    }
    private static String read(InputStream is,long max)throws Exception{try(InputStream in=is;ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[16384];long n=0;int k;while((k=in.read(b))!=-1){n+=k;if(n>max)throw new IOException("فهرست بیش از حد مجاز است");out.write(b,0,k);}return out.toString("UTF-8");}}
    private JSONObject meta(JSONObject m)throws Exception{String id=m.getString("id"),mime=m.getString("mime"),name=m.getString("name");long size=m.getLong("size");if(!id.matches(HASH)||size<=0||name.length()>160||!m.getString("ext").equals(ext(mime)))throw new IOException("اطلاعات سند نامعتبر");return m;}
    private File file(JSONObject m)throws Exception{return new File(dir,m.getString("id")+ext(m.getString("mime")));}
    private JSONObject stored(String id)throws Exception{if(!id.matches(HASH))throw new IOException("شناسه فایل نامعتبر");try(InputStream in=new FileInputStream(new File(dir,id+".json"))){return meta(new JSONObject(read(in,8192)));}}
    private JSONArray local()throws Exception{JSONArray items=new JSONArray();File[] entries=dir.listFiles((d,n)->n.matches(HASH+"\\.json"));if(entries!=null)for(File f:entries){try{JSONObject m=stored(f.getName().substring(0,64));File data=file(m);if(data.isFile()&&data.length()==m.getLong("size"))items.put(m);}catch(Exception ignored){}}return items;}
    private JSONArray remote(Pair p)throws Exception{HttpsURLConnection conn=connection(p,"/v1/list");active=conn;try{if(conn.getResponseCode()!=200)throw new IOException("دسترسی به کتابخانه ممکن نشد؛ اتصال رایانه و کد را بررسی کنید");JSONObject j=new JSONObject(read(conn.getInputStream(),META_MAX));if(j.getInt("schema")!=1)throw new IOException("نسخه کتابخانه ناسازگار");JSONArray a=j.getJSONArray("items");for(int i=0;i<a.length();i++)meta(a.getJSONObject(i));return a;}finally{conn.disconnect();active=null;}}
    private JSONObject download(Pair p,String id)throws Exception{
        if(!id.matches(HASH))throw new IOException("شناسه سند نامعتبر");JSONArray a=remote(p);JSONObject item=null;for(int i=0;i<a.length();i++)if(id.equals(a.getJSONObject(i).getString("id"))){item=a.getJSONObject(i);break;}
        if(item==null)throw new IOException("سند در فهرست مجاز یافت نشد");
        long size=item.getLong("size");File target=file(item),meta=new File(dir,id+".json");
        if(target.isFile()&&target.length()==size&&digest(target).equals(id)){writeMeta(meta,item);return item;}
        if(dir.getUsableSpace()<size+Math.min(size,16L*1024*1024))throw new IOException("فضای آزاد گوشی کافی نیست");
        File tmp=File.createTempFile("hadi-",".partial",dir);HttpsURLConnection conn=connection(p,"/v1/file/"+id);active=conn;
        try{if(conn.getResponseCode()!=200||!id.equals(conn.getHeaderField("X-Banagar-SHA256"))||!item.getString("mime").equals(conn.getContentType()))throw new IOException("هویت سند تأیید نشد");
            String length=conn.getHeaderField("Content-Length");if(length==null||Long.parseLong(length)!=size)throw new IOException("اندازه سند تطبیق ندارد");
            MessageDigest d=MessageDigest.getInstance("SHA-256");long n=0;byte[] b=new byte[65536];int k;
            try(InputStream in=conn.getInputStream();FileOutputStream out=new FileOutputStream(tmp)){while((k=in.read(b))!=-1){n+=k;if(n>size||Thread.currentThread().isInterrupted())throw new IOException("دریافت متوقف شد");out.write(b,0,k);d.update(b,0,k);}out.getFD().sync();}
            if(n!=size||!id.equals(hex(d.digest())))throw new IOException("هش سند با بانک اصلی تطبیق ندارد");
            // Never replace an unrelated file; the content-addressed name is validated.
            if(target.exists()){if(!digest(target).equals(id))throw new IOException("نسخه قبلی آسیب دیده؛ بازنویسی خودکار انجام نشد");}else if(!tmp.renameTo(target))throw new IOException("ثبت فایل در گوشی ممکن نشد");
            writeMeta(meta,item);return item;
        }finally{conn.disconnect();active=null;tmp.delete();}
    }
    private void writeMeta(File f,JSONObject m)throws Exception{if(f.exists()){stored(m.getString("id"));return;}File tmp=File.createTempFile("hadi-meta-",".partial",dir);try{try(FileOutputStream out=new FileOutputStream(tmp)){out.write(m.toString().getBytes("UTF-8"));out.getFD().sync();}if(!tmp.renameTo(f))throw new IOException("ثبت مشخصات فایل ممکن نشد");}finally{tmp.delete();}}
    private void reply(JavaScriptReplyProxy proxy,JSONObject o){activity.runOnUiThread(()->{try{proxy.postMessage(o.toString());}catch(Exception ignored){}});}
    boolean handle(String action,JSONObject request,JavaScriptReplyProxy proxy){if(!action.startsWith("hadiLan"))return false;
        if(action.equals("hadiLanDisconnect")){epoch.incrementAndGet();pair=null;pendingProbe=null;HttpsURLConnection x=active;if(x!=null)x.disconnect();}
        final long requestEpoch=epoch.get();
        worker.execute(()->{JSONObject out=new JSONObject();try{out.put("type","hadiLan");out.put("requestId",request.optString("requestId"));
            if(action.equals("hadiLanProbe")){
                if(qa)throw new IOException("نسخه QA به بانک واقعی متصل نمی‌شود");
                pendingProbe=null;Probe q=probe(new Endpoint(request.optString("address","")));if(epoch.get()!=requestEpoch)throw new IOException("اتصال لغو شد");pendingProbe=q;
                out.put("fingerprint",q.fingerprint().toUpperCase(Locale.ROOT));out.put("expiresAt",q.expires);
            }else if(action.equals("hadiLanPairShort")){
                if(qa)throw new IOException("نسخه QA به بانک واقعی متصل نمی‌شود");
                Probe q=pendingProbe;pendingProbe=null;
                Pair p=pairShort(q,request.optString("code",""),request.optString("fingerprint",""));
                JSONArray items=remote(p);if(epoch.get()!=requestEpoch)throw new IOException("اتصال لغو شد");pair=p;out.put("items",items);
            }else if(action.equals("hadiLanPair")){
                if(qa)throw new IOException("نسخه QA به بانک واقعی متصل نمی‌شود");
                String code=request.optString("code","").trim();if(!code.startsWith("HADI1.")||code.length()>700)throw new IOException("کد جفت‌سازی نامعتبر است");
                Pair p=new Pair(new JSONObject(new String(android.util.Base64.decode(code.substring(6),android.util.Base64.URL_SAFE|android.util.Base64.NO_WRAP|android.util.Base64.NO_PADDING),"UTF-8")));
                JSONArray items=remote(p);if(epoch.get()!=requestEpoch)throw new IOException("اتصال لغو شد");pair=p;out.put("items",items);
            }else if(action.equals("hadiLanLocal")){out.put("items",local());out.put("paired",pair!=null);out.put("availableBytes",dir.getUsableSpace());}
            else if(action.equals("hadiLanChat")){
                if(qa)throw new IOException("نسخه QA به هسته واقعی متصل نمی‌شود");
                Pair p=pair;if(p==null)throw new IOException("ابتدا با بانک ویندوز جفت شوید");
                String text=request.optString("text","").trim();if(text.isEmpty()||text.length()>4000)throw new IOException("متن نامعتبر است");
                byte[] body=new JSONObject().put("text",text).toString().getBytes("UTF-8");
                HttpsURLConnection conn=connection(p,"/v1/hadi/chat");active=conn;
                try{conn.setReadTimeout(260000);conn.setRequestMethod("POST");conn.setRequestProperty("Content-Type","application/json");conn.setFixedLengthStreamingMode(body.length);conn.setDoOutput(true);try(OutputStream stream=conn.getOutputStream()){stream.write(body);}
                    if(conn.getResponseCode()!=200)throw new IOException("هسته مرکزی در دسترس نیست یا مدیر گفت‌وگو را فعال نکرده است");
                    JSONObject result=new JSONObject(read(conn.getInputStream(),65536));
                    if(epoch.get()!=requestEpoch||pair!=p||!result.optBoolean("ok"))throw new IOException("اتصال لغو شد");
                    String answer=result.getString("answer"),model=result.getString("model");if(answer.trim().isEmpty()||answer.length()>16000||!(model.equals("qwen2.5:7b")||model.equals("qwen2.5:3b")||model.equals("qwen2.5:14b")))throw new IOException("پاسخ هسته نامعتبر است");
                    out.put("answer",answer);out.put("model",model);
                }finally{conn.disconnect();active=null;}
            }
            else if(action.equals("hadiLanBusiness")){
                if(qa)throw new IOException("نسخه QA به سرویس واقعی متصل نمی‌شود");
                Pair p=pair;if(p==null)throw new IOException("ابتدا با بانک ویندوز جفت شوید");
                String op=request.optString("op","");if(!"main".equals(request.optString("workspace"))||!java.util.Arrays.asList("status","chat","contacts","conversations","messages").contains(op))throw new IOException("فرمان نامعتبر");
                JSONObject input=request.optJSONObject("body");if(input==null)input=new JSONObject();
                byte[] body=new JSONObject().put("workspace","main").put("op",op).put("body",input).toString().getBytes("UTF-8");
                if(body.length>24000)throw new IOException("درخواست بیش از حد مجاز");
                HttpsURLConnection conn=connection(p,"/v1/business/read");active=conn;
                try{conn.setReadTimeout(260000);conn.setRequestMethod("POST");conn.setRequestProperty("Content-Type","application/json");conn.setFixedLengthStreamingMode(body.length);conn.setDoOutput(true);try(OutputStream stream=conn.getOutputStream()){stream.write(body);}
                    if(conn.getResponseCode()!=200)throw new IOException("سرویس کسب‌وکار در دسترس نیست یا مدیر آن را فعال نکرده است");
                    JSONObject result=new JSONObject(read(conn.getInputStream(),1024*1024));
                    if(epoch.get()!=requestEpoch||pair!=p||!result.optBoolean("ok"))throw new IOException("اتصال لغو شد");
                    for(String k:new String[]{"workspace","jarvis","crm","answer","model","provider","items","next"})if(result.has(k))out.put(k,result.get(k));
                }finally{conn.disconnect();active=null;}
            }
            else if(action.equals("hadiLanList")){Pair p=pair;if(p==null)throw new IOException("ابتدا با بانک ویندوز جفت شوید");out.put("items",remote(p));}
            else if(action.equals("hadiLanDownload")){Pair p=pair;if(p==null)throw new IOException("ابتدا با بانک ویندوز جفت شوید");out.put("item",download(p,request.optString("id")));}
            else if(action.equals("hadiLanRead")){
                JSONObject m=stored(request.optString("id"));File f=file(m);long size=m.getLong("size"),offset=request.optLong("offset",-1);int length=request.optInt("length",0);
                if(size>40L*1024*1024||offset<0||length<1||length>196608||offset>size||length>size-offset||!f.isFile()||f.length()!=size)throw new IOException("درخواست خواندن سند معتبر نیست");
                if(offset==0&&!digest(f).equals(m.getString("id")))throw new IOException("هش اصل فایل معتبر نیست");
                byte[] bytes=new byte[length];try(RandomAccessFile r=new RandomAccessFile(f,"r")){r.seek(offset);r.readFully(bytes);}
                out.put("data",android.util.Base64.encodeToString(bytes,android.util.Base64.NO_WRAP));out.put("offset",offset);out.put("size",size);
            }
            else if(action.equals("hadiLanOpen")){JSONObject m=stored(request.optString("id"));File f=file(m);if(!f.isFile()||f.length()!=m.getLong("size")||!digest(f).equals(m.getString("id")))throw new IOException("اصل فایل معتبر نیست");
                Uri uri=FileProvider.getUriForFile(activity,activity.getPackageName()+".hadi.library",f);Intent i=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,m.getString("mime")).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                activity.runOnUiThread(()->{try{activity.startActivity(Intent.createChooser(i,"باز کردن سند بناگر"));}catch(Exception e){android.widget.Toast.makeText(activity,"نمایشگر مناسب نصب نشده است",android.widget.Toast.LENGTH_LONG).show();}});
            }else if(!action.equals("hadiLanDisconnect"))throw new IOException("فرمان نامعتبر");
            out.put("ok",true);
        }catch(Exception e){try{out.put("ok",false);out.put("error",e.getMessage()==null?"عملیات کتابخانه انجام نشد":e.getMessage());}catch(Exception ignored){}}
        reply(proxy,out);});return true;
    }
    void close(){epoch.incrementAndGet();pair=null;pendingProbe=null;HttpsURLConnection c=active;if(c!=null)c.disconnect();worker.shutdownNow();}
}

