package ir.banagar.voice;

import android.app.Activity;
import androidx.webkit.JavaScriptReplyProxy;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;

/** Public, credential-free, read-only company feed. Remote content is data, never commands. */
final class BanagarPublicSite {
    private static final int MAX_BYTES=256*1024;
    private static final String[] SECTIONS={"company","products","services","portfolio","catalog","news","contact"};
    private final Activity activity;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private volatile boolean closed;
    private boolean busy;
    BanagarPublicSite(Activity activity){this.activity=activity;}
    static URI allowed(String value)throws Exception{
        if(value==null||value.length()>420)throw new IOException("URL length");
        URI u=new URI(value);
        String h=u.getHost();
        if(h==null||!"https".equalsIgnoreCase(u.getScheme())||u.getRawUserInfo()!=null||u.getRawQuery()!=null||u.getRawFragment()!=null||(u.getPort()!=-1&&u.getPort()!=443))throw new IOException("HTTPS host");
        h=h.toLowerCase(Locale.ROOT);
        if(!h.equals("banagar.com")&&!h.endsWith(".banagar.com"))throw new IOException("Company domain only");
        String path=u.getRawPath();
        if(path==null||path.isEmpty())path="/";
        if(!path.matches("/[A-Za-z0-9._/-]{0,250}")||path.contains("..")||path.contains("//"))throw new IOException("Public path");
        return u;
    }
    private static boolean publicAddress(InetAddress a){
        if(a.isAnyLocalAddress()||a.isLoopbackAddress()||a.isLinkLocalAddress()||a.isSiteLocalAddress()||a.isMulticastAddress())return false;
        byte[] b=a.getAddress();
        if(b.length==4){
            int x=b[0]&255,y=b[1]&255;
            if(x==0||x==127||x>=224||(x==100&&y>=64&&y<=127)||(x==169&&y==254)||(x==192&&y==0)||(x==198&&(y==18||y==19)))return false;
        }else if(b.length==16&&((b[0]&0xfe)==0xfc))return false;
        return true;
    }
    private static String limited(JSONObject row,String field,int limit){
        Object v=row.opt(field);
        if(!(v instanceof String))return "";
        String s=((String)v).replaceAll("[\\p{Cntrl}&&[^\\n\\t]]","").trim();
        return s.length()>limit?s.substring(0,limit):s;
    }
    private static JSONObject clean(JSONObject body,URI source)throws Exception{
        if(body.optInt("schema",-1)!=1||!"public".equals(body.optString("visibility")))throw new IOException("Public schema");
        JSONArray rows=body.optJSONArray("sections");if(rows==null||rows.length()>60)throw new IOException("Sections");
        JSONArray list=new JSONArray();
        for(int i=0;i<rows.length();i++){
            JSONObject row=rows.optJSONObject(i);if(row==null)continue;
            String category=limited(row,"category",20),title=limited(row,"title",120),summary=limited(row,"summary",1000),link=limited(row,"url",400);
            boolean valid=false;for(String x:SECTIONS)if(x.equals(category)){valid=true;break;}
            if(!valid||title.isEmpty())continue;
            JSONObject c=new JSONObject();c.put("category",category);c.put("title",title);c.put("summary",summary);
            if(!link.isEmpty())try{c.put("url",allowed(link).toString());}catch(Exception ignored){}
            list.put(c);
        }
        JSONObject out=new JSONObject();out.put("schema",1);out.put("visibility","public");out.put("title",limited(body,"title",100));out.put("updated",limited(body,"updated",50));out.put("sections",list);out.put("source",source.toString());return out;
    }
    private static JSONObject fetch(URI requested)throws Exception{
        URI u=requested;
        for(int hops=0;hops<=2;hops++){
            for(InetAddress a:InetAddress.getAllByName(u.getHost()))if(!publicAddress(a))throw new IOException("Non-public address");
            HttpsURLConnection c=(HttpsURLConnection)u.toURL().openConnection();
            try{
                c.setInstanceFollowRedirects(false);c.setConnectTimeout(8000);c.setReadTimeout(8000);c.setUseCaches(false);
                c.setRequestMethod("GET");c.setRequestProperty("Accept","application/json");c.setRequestProperty("Cookie","");c.setRequestProperty("Authorization","");c.setRequestProperty("User-Agent","Banagar-Public-Feed/1");
                int code=c.getResponseCode();
                if(code==301||code==302||code==303||code==307||code==308){String redirect=c.getHeaderField("Location");if(redirect==null||hops==2)throw new IOException("Redirect");u=allowed(u.resolve(redirect).toString());continue;}
                if(code!=200)throw new IOException("HTTP "+code);
                String ct=c.getContentType();if(ct==null||!(ct.toLowerCase(Locale.ROOT).startsWith("application/json")||ct.toLowerCase(Locale.ROOT).contains("+json")))throw new IOException("JSON required");
                if(c.getContentLength()>MAX_BYTES)throw new IOException("Feed too large");
                try(InputStream in=c.getInputStream();ByteArrayOutputStream buf=new ByteArrayOutputStream()){
                    byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1){if(buf.size()+n>MAX_BYTES)throw new IOException("Feed too large");buf.write(b,0,n);}
                    return clean(new JSONObject(new String(buf.toByteArray(),StandardCharsets.UTF_8)),u);
                }
            }finally{c.disconnect();}
        }
        throw new IOException("Redirect");
    }
    private void respond(JavaScriptReplyProxy p,String id,JSONObject data,String error){
        if(closed)return;
        try{JSONObject out=new JSONObject();out.put("type","publicSite");out.put("requestId",id);out.put("ok",data!=null);if(data!=null)out.put("data",data);else out.put("error",error);p.postMessage(out.toString());}catch(Exception ignored){}
    }
    boolean handle(String action,JSONObject r,JavaScriptReplyProxy p){
        if(!"publicSiteRead".equals(action))return false;
        String id=r.optString("requestId");
        if(!id.matches("site-[0-9]{1,14}"))return true;
        if(closed||busy){respond(p,id,null,"درخواست سایت قبلی در حال اجرا است.");return true;}
        final URI url;
        try{url=allowed(r.optString("url"));}catch(Exception e){respond(p,id,null,"فقط HTTPS بدون اطلاعات ورود یا پارامتر، در دامنه شرکت بناگر مجاز است.");return true;}
        busy=true;
        worker.execute(()->{
            JSONObject data=null;String error="";
            try{data=fetch(url);}catch(Exception e){error="منبع عمومی JSON در دسترس یا معتبر نیست. مسیر روی هاست، اینترنت و ساختار feed را بررسی کنید.";}
            final JSONObject result=data;final String message=error;
            activity.runOnUiThread(()->{busy=false;respond(p,id,result,message);});
        });
        return true;
    }
    void close(){closed=true;worker.shutdownNow();}
}
