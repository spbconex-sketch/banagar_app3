package ir.banagar.voice;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.core.content.FileProvider;
import androidx.webkit.JavaScriptReplyProxy;
import org.json.*;
import java.io.*;
import java.net.URL;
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
    private volatile HttpsURLConnection active;
    private static final long META_MAX=4L*1024*1024;
    private static final String HASH="[a-f0-9]{64}";
    HadiLibrary(Activity a,boolean qa){activity=a;this.qa=qa;dir=new File(a.getFilesDir(),"hadi-library");dir.mkdirs();}
    private static class Pair {final String ip,pin,token;final int port;Pair(JSONObject j)throws Exception{ip=j.getString("ip");pin=j.getString("pin");token=j.getString("token");port=j.getInt("port");if(!privateIP(ip)||port<1||port>65535||!pin.matches(HASH)||!token.matches(HASH))throw new IOException("کد اتصال نامعتبر است");}}
    static boolean privateIP(String ip){if(ip==null||!ip.matches("([0-9]{1,3}\\.){3}[0-9]{1,3}"))return false;String[] s=ip.split("\\.");int[] x=new int[4];for(int i=0;i<4;i++){x[i]=Integer.parseInt(s[i]);if(x[i]>255||!s[i].equals(""+x[i]))return false;}return x[0]==10||x[0]==192&&x[1]==168||x[0]==172&&x[1]>=16&&x[1]<=31;}
    private String ext(String mime)throws IOException{switch(mime){case "application/pdf":return ".pdf";case "image/jpeg":return ".jpg";case "image/png":return ".png";case "image/webp":return ".webp";default:throw new IOException("نوع سند مجاز نیست");}}
    private static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte x:b)s.append(String.format(Locale.ROOT,"%02x",x&255));return s.toString();}
    private static String digest(File f)throws Exception{MessageDigest d=MessageDigest.getInstance("SHA-256");try(InputStream in=new FileInputStream(f)){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)d.update(b,0,n);}return hex(d.digest());}
    private HttpsURLConnection connection(Pair p,String route)throws Exception{
        SSLContext ssl=SSLContext.getInstance("TLS");
        X509TrustManager trust=new X509TrustManager(){
            public X509Certificate[] getAcceptedIssuers(){return new X509Certificate[0];}
            public void checkClientTrusted(X509Certificate[] chain,String auth)throws java.security.cert.CertificateException{throw new java.security.cert.CertificateException("Client cert not accepted");}
            public void checkServerTrusted(X509Certificate[] chain,String auth)throws java.security.cert.CertificateException{
                try{if(chain==null||chain.length!=1)throw new GeneralSecurityException();chain[0].checkValidity();String h=hex(MessageDigest.getInstance("SHA-256").digest(chain[0].getEncoded()));if(!MessageDigest.isEqual(h.getBytes("US-ASCII"),p.pin.getBytes("US-ASCII")))throw new GeneralSecurityException();}
                catch(Exception e){throw new java.security.cert.CertificateException("BANAGAR certificate pin mismatch");}
            }};
        ssl.init(null,new TrustManager[]{trust},new SecureRandom());
        HttpsURLConnection conn=(HttpsURLConnection)new URL("https://"+p.ip+":"+p.port+route).openConnection();
        conn.setSSLSocketFactory(ssl.getSocketFactory());
        // The exact numeric host and pinned certificate are both carried by the private pairing code.
        conn.setHostnameVerifier((host,session)->host.equals(p.ip));
        conn.setInstanceFollowRedirects(false);conn.setConnectTimeout(12000);conn.setReadTimeout(60000);
        conn.setRequestProperty("Authorization","Bearer "+p.token);conn.setRequestMethod("GET");return conn;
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
        if(action.equals("hadiLanDisconnect")){pair=null;HttpsURLConnection x=active;if(x!=null)x.disconnect();}
        worker.execute(()->{JSONObject out=new JSONObject();try{out.put("type","hadiLan");out.put("requestId",request.optString("requestId"));
            if(action.equals("hadiLanPair")){
                if(qa)throw new IOException("نسخه QA به بانک واقعی متصل نمی‌شود");
                String code=request.optString("code","").trim();if(!code.startsWith("HADI1.")||code.length()>700)throw new IOException("کد جفت‌سازی نامعتبر است");
                Pair p=new Pair(new JSONObject(new String(android.util.Base64.decode(code.substring(6),android.util.Base64.URL_SAFE|android.util.Base64.NO_WRAP|android.util.Base64.NO_PADDING),"UTF-8")));
                JSONArray items=remote(p);pair=p;out.put("items",items);
            }else if(action.equals("hadiLanLocal"))out.put("items",local());
            else if(action.equals("hadiLanList")){Pair p=pair;if(p==null)throw new IOException("ابتدا با بانک ویندوز جفت شوید");out.put("items",remote(p));}
            else if(action.equals("hadiLanDownload")){Pair p=pair;if(p==null)throw new IOException("ابتدا با بانک ویندوز جفت شوید");out.put("item",download(p,request.optString("id")));}
            else if(action.equals("hadiLanOpen")){JSONObject m=stored(request.optString("id"));File f=file(m);if(!f.isFile()||f.length()!=m.getLong("size")||!digest(f).equals(m.getString("id")))throw new IOException("اصل فایل معتبر نیست");
                Uri uri=FileProvider.getUriForFile(activity,activity.getPackageName()+".hadi.library",f);Intent i=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,m.getString("mime")).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                activity.runOnUiThread(()->{try{activity.startActivity(Intent.createChooser(i,"باز کردن سند بناگر"));}catch(Exception e){android.widget.Toast.makeText(activity,"نمایشگر مناسب نصب نشده است",android.widget.Toast.LENGTH_LONG).show();}});
            }else if(!action.equals("hadiLanDisconnect"))throw new IOException("فرمان نامعتبر");
            out.put("ok",true);
        }catch(Exception e){try{out.put("ok",false);out.put("error",e.getMessage()==null?"عملیات کتابخانه انجام نشد":e.getMessage());}catch(Exception ignored){}}
        reply(proxy,out);});return true;
    }
    void close(){pair=null;HttpsURLConnection c=active;if(c!=null)c.disconnect();worker.shutdownNow();}
}
