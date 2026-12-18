package ir.banagar.voice;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.*;
import android.graphics.pdf.PdfDocument;
import android.graphics.pdf.PdfRenderer;
import android.os.ParcelFileDescriptor;
import android.net.Uri;
import androidx.core.content.FileProvider;
import androidx.webkit.JavaScriptReplyProxy;
import org.json.JSONObject;
import java.io.*;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;

/** Private, bounded staging. The OS chooser never asserts delivery to a recipient. */
final class BanagarDocumentShare {
    private static final long LIMIT = 80L * 1024 * 1024;
    private static final int MAX_FILES = 80, MAX_PAGES = 120;
    private final Activity activity;
    private final File root;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private File dir;
    private String session;
    private int expected, index;
    private long total, remaining;
    private OutputStream out;
    private final List<File> files = new ArrayList<>();
    private final Set<String> landscapeFiles = new HashSet<>();
    static final int PICK_SAVE_PDF=7815;
    private File saveFile; private JavaScriptReplyProxy saveReply;
    private boolean busy, closed;
    BanagarDocumentShare(Activity activity) {
        this.activity=activity;
        root=new File(activity.getCacheDir(),"banagar-share");
        root.mkdirs();
        File[] old=root.listFiles();
        if(old!=null)for(File f:old)if(System.currentTimeMillis()-f.lastModified()>24L*60*60*1000)remove(f);
    }
    private static void remove(File f) {
        if(f.isDirectory()){File[] a=f.listFiles();if(a!=null)for(File x:a)remove(x);}
        f.delete();
    }
    private void respond(JavaScriptReplyProxy proxy, boolean ok, String value, String error) {
        if(closed)return;
        try {
            JSONObject j=new JSONObject();j.put("type","documentShare");j.put("ok",ok);
            j.put("session",value==null?"":value);j.put("error",error==null?"":error);
            proxy.postMessage(j.toString());
        }catch(Exception ignored){}
    }
    private void reset(boolean delete) {
        if(out!=null)try{out.close();}catch(IOException ignored){}
        out=null; if(delete&&dir!=null)remove(dir);
        dir=null;session=null;files.clear();landscapeFiles.clear();total=remaining=0;index=expected=0;
    }
    boolean handle(String action,JSONObject r,JavaScriptReplyProxy p) {
        if(!action.startsWith("docShare"))return false;
        try {
            if(busy)throw new IOException("آماده‌سازی قبلی هنوز در جریان است");
            if(action.equals("docShareBegin")){
                reset(true);expected=r.getInt("count");
                if(expected<1||expected>MAX_FILES)throw new IOException("تعداد اسناد خارج از محدوده است");
                session=UUID.randomUUID().toString();dir=new File(root,session);
                if(!dir.mkdir())throw new IOException("ساخت فضای موقت ممکن نیست");
                respond(p,true,session,null);return true;
            }
            if(session==null||!session.equals(r.optString("session")))throw new IOException("نشست ارسال معتبر نیست");
            if(action.equals("docShareAbort")){reset(true);respond(p,true,null,null);return true;}
            if(action.equals("docShareFile")){
                if(out!=null||index>=expected)throw new IOException("ترتیب فایل‌ها نادرست است");
                long size=r.getLong("size");String ext=r.getString("ext");
                if(!ext.matches("pdf|png|jpg")||size<1||size>LIMIT-total)throw new IOException("نوع یا حجم فایل پذیرفته نیست (حداکثر ۸۰ مگابایت)");
                File file=new File(dir,String.format(Locale.ROOT,"%03d.%s",index,ext));
                out=new BufferedOutputStream(new FileOutputStream(file));files.add(file);
                if(r.optBoolean("landscape",false)&&!ext.equals("pdf"))landscapeFiles.add(file.getName());
                remaining=size;total+=size;respond(p,true,session,null);return true;
            }
            if(action.equals("docShareChunk")){
                if(out==null||r.getInt("index")!=index)throw new IOException("ترتیب انتقال ناقص است");
                String encoded=r.getString("data");
                if(encoded.length()>180000)throw new IOException("قطعه بیش از حد بزرگ است");
                byte[] bytes=android.util.Base64.decode(encoded,android.util.Base64.NO_WRAP);
                if(bytes.length<1||bytes.length>remaining)throw new IOException("اندازه انتقال نادرست است");
                out.write(bytes);remaining-=bytes.length;
                if(remaining==0){out.close();out=null;index++;}
                respond(p,true,session,null);return true;
            }
            if(action.equals("docShareFinish")){
                if(index!=expected||out!=null)throw new IOException("همه فایل‌ها دریافت نشدند");
                String text=r.optString("text"), recipient=r.optString("recipient"), channel=r.optString("channel"), format=r.optString("format","pdf");
                if(text.length()>1000||recipient.length()>180||!format.matches("pdf|png|jpg")||!channel.matches("wa|bl|choose|save"))throw new IOException("تنظیمات ارسال نامعتبر است");
                if(!format.equals("pdf")&&(files.size()!=1||!files.get(0).getName().endsWith("."+format)))throw new IOException("فقط یک تصویر هم‌قالب مجاز است");
                String rawName=r.optString("name","Banagar-documents").replaceAll("[^\\p{L}\\p{N} _.-]","_").replaceAll("^\\.+","");
                final String safeName=rawName.trim().isEmpty()?"Banagar-documents":rawName.substring(0,Math.min(75,rawName.length())).trim();
                final File folder=dir;final List<File> inputs=new ArrayList<>(files);final Set<String> landscapes=new HashSet<>(landscapeFiles);busy=true;reset(false);
                worker.execute(()->{
                    try {
                        File output=new File(folder,safeName+"."+format);
                        int pages=0;
                        if(format.equals("pdf")&&inputs.size()==1&&inputs.get(0).getName().endsWith(".pdf")){
                            // One uploaded PDF is shared unchanged, preserving vector text and signatures.
                            File original=inputs.get(0);
                            try(PdfRenderer rr=new PdfRenderer(ParcelFileDescriptor.open(original,ParcelFileDescriptor.MODE_READ_ONLY))){
                                pages=rr.getPageCount();if(pages<1||pages>MAX_PAGES)throw new IOException("PDF pages");
                            }
                            if(!original.renameTo(output))throw new IOException("original PDF");
                        }else if(format.equals("pdf"))pages=makePdf(inputs,output,landscapes);
                        else if(!inputs.get(0).renameTo(output))throw new IOException("آماده‌سازی تصویر ممکن نیست");
                        for(File f:inputs)f.delete();
                        final int count=pages;
                        activity.runOnUiThread(()->{
                            if(closed){remove(folder);return;}
                            if(channel.equals("save")){
                                saveFile=output;saveReply=p;
                                try{Intent pick=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/pdf").putExtra(Intent.EXTRA_TITLE,output.getName());activity.startActivityForResult(pick,PICK_SAVE_PDF);}
                                catch(Exception e){saveFile=null;saveReply=null;busy=false;remove(folder);respond(p,false,null,"ذخیره فایل ممکن نیست");}return;
                            }
                            String msg=(count>0?count+" صفحه PDF":"یک تصویر")+" آماده است.\n"+(recipient.isEmpty()?"":"گیرندهٔ پیشنهادی: "+recipient+"\n")+"در پیام‌رسان "+(channel.equals("wa")?"واتساپ":channel.equals("bl")?"بله":"دلخواه")+"، گیرنده را دوباره بررسی کنید.\n"+text;
                            AlertDialog dialog=new AlertDialog.Builder(activity).setTitle("بازبینی ارسال اسناد").setMessage(msg)
                                .setPositiveButton("انتخاب پیام‌رسان",(d,w)->{
                                    try {
                                        Uri uri=FileProvider.getUriForFile(activity,activity.getPackageName()+".updates",output);
                                        String mime=format.equals("pdf")?"application/pdf":format.equals("png")?"image/png":"image/jpeg";
                                        Intent send=new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM,uri).putExtra(Intent.EXTRA_TEXT,text);
                                        send.setClipData(ClipData.newRawUri("Banagar",uri));
                                        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                                        activity.startActivity(Intent.createChooser(send,"انتخاب واتساپ یا بله"));
                                        respond(p,true,null,null);
                                    }catch(Exception e){remove(folder);respond(p,false,null,"اشتراک فایل در دستگاه ممکن نیست");}
                                    busy=false;
                                }).setNegativeButton("لغو",(d,w)->{busy=false;remove(folder);respond(p,false,null,"ارسال لغو شد");})
                                .setOnCancelListener(d->{busy=false;remove(folder);respond(p,false,null,"ارسال لغو شد");}).create();
                            dialog.show();
                        });
                    }catch(Exception|OutOfMemoryError e){remove(folder);activity.runOnUiThread(()->{busy=false;respond(p,false,null,"ساخت PDF کامل ممکن نشد؛ هیچ فایلی ارسال نشد. تعداد یا حجم اسناد را کم کنید.");});}
                });return true;
            }
            throw new IOException("فرمان نامعتبر");
        }catch(Exception e){
            if(!busy)reset(true);
            respond(p,false,null,e.getMessage());return true;
        }
    }
    private int makePdf(List<File> inputs,File output,Set<String> landscapes)throws IOException {
        PdfDocument doc=new PdfDocument();
        try{
            int page=0;
            for(File f:inputs){
                if(f.getName().endsWith(".pdf")){
                    try(ParcelFileDescriptor fd=ParcelFileDescriptor.open(f,ParcelFileDescriptor.MODE_READ_ONLY); PdfRenderer renderer=new PdfRenderer(fd)){
                        int n=renderer.getPageCount();if(n<1||page+n>MAX_PAGES)throw new IOException("تعداد صفحات نامعتبر");
                        for(int i=0;i<n;i++)try(PdfRenderer.Page src=renderer.openPage(i)){
                            int w=src.getWidth(),h=src.getHeight();
                            float scale=1600f/Math.max(w,h);
                            Bitmap b=Bitmap.createBitmap(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)),Bitmap.Config.ARGB_8888);
                            try{b.eraseColor(Color.WHITE);src.render(b,null,null,PdfRenderer.Page.RENDER_MODE_FOR_PRINT);addPage(doc,b,++page,w>h);}finally{b.recycle();}
                        }
                    }
                } else {
                    BitmapFactory.Options o=new BitmapFactory.Options();o.inJustDecodeBounds=true;BitmapFactory.decodeFile(f.getPath(),o);
                    int w=o.outWidth,h=o.outHeight;
                    if(w<1||h<1||w>30000||h>30000)throw new IOException("تصویر نامعتبر");
                    // Tall document renderings are split into consecutive complete pages, not cropped off.
                    boolean landscape=landscapes.contains(f.getName());
                    int step=landscape?(h<=w*.95f?h:Math.max(1,Math.round(w*.69f))):Math.max(1,Math.round(w*1.40f));
                    BitmapRegionDecoder decoder=BitmapRegionDecoder.newInstance(f.getPath(),false);
                    if(decoder==null)throw new IOException("خواندن تصویر ممکن نیست");
                    try{
                        for(int top=0;top<h;top+=step){
                            if(++page>MAX_PAGES)throw new IOException("تعداد صفحات بیش از حد مجاز");
                            int bottom=Math.min(h,top+step);
                            BitmapFactory.Options sample=new BitmapFactory.Options();
                            sample.inSampleSize=1;while(Math.max(w,bottom-top)/sample.inSampleSize>2200)sample.inSampleSize*=2;
                            Bitmap b=decoder.decodeRegion(new Rect(0,top,w,bottom),sample);
                            if(b==null)throw new IOException("خواندن صفحه ممکن نیست");
                            try{addPage(doc,b,page,landscape);}finally{b.recycle();}
                        }
                    }finally{decoder.recycle();}
                }
            }
            if(page<1)throw new IOException("سند خالی");
            try(OutputStream stream=new FileOutputStream(output)){doc.writeTo(stream);}
            if(output.length()<1||output.length()>LIMIT)throw new IOException("حجم PDF خارج از محدوده");
            return page;
        }finally{doc.close();}
    }
    private static void addPage(PdfDocument doc,Bitmap b,int n,boolean landscape){
        int pw=landscape?842:595,ph=landscape?595:842;
        PdfDocument.Page p=doc.startPage(new PdfDocument.PageInfo.Builder(pw,ph,n).create());
        float scale=Math.min((pw-40f)/b.getWidth(),(ph-40f)/b.getHeight()),w=b.getWidth()*scale,h=b.getHeight()*scale;
        Canvas c=p.getCanvas();c.drawColor(Color.WHITE);
        Paint paint=new Paint(Paint.FILTER_BITMAP_FLAG);
        c.drawBitmap(b,null,new RectF((pw-w)/2,20,(pw+w)/2,20+h),paint);doc.finishPage(p);
    }
    boolean saveResult(int requestCode,int resultCode,Intent data){
        if(requestCode!=PICK_SAVE_PDF)return false;
        final File f=saveFile;final JavaScriptReplyProxy p=saveReply;saveFile=null;saveReply=null;
        if(f==null||p==null){busy=false;return true;}
        if(resultCode!=Activity.RESULT_OK||data==null||data.getData()==null){remove(f.getParentFile());busy=false;respond(p,false,null,"ذخیره لغو شد");return true;}
        Uri uri=data.getData();
        worker.execute(()->{
            boolean ok=false;
            try(InputStream in=new FileInputStream(f);OutputStream os=activity.getContentResolver().openOutputStream(uri,"w")){
                if(os==null)throw new IOException("output");
                byte[] buffer=new byte[65536];int n;while((n=in.read(buffer))!=-1)os.write(buffer,0,n);os.flush();ok=true;
            }catch(Exception ignored){}
            final boolean done=ok;remove(f.getParentFile());
            activity.runOnUiThread(()->{busy=false;respond(p,done,null,done?"":"ذخیره کامل نشد؛ فایل خروجی را بررسی کنید.");});
        });return true;
    }
    void close(){closed=true;if(!busy)reset(true);worker.shutdown();}
}
