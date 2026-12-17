package ir.banagar.voice;
import android.app.Activity;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.widget.*;
import java.util.Locale;
public class MainActivity extends Activity {
 TextToSpeech tts; boolean ready; TextView status;
 public void onCreate(Bundle b){super.onCreate(b); LinearLayout l=new LinearLayout(this);l.setOrientation(1);l.setPadding(24,24,24,24);status=new TextView(this);status.setText("در حال اتصال به موتور پیش‌فرض اندروید");l.addView(status);Button test=new Button(this);test.setText("آزمایش مستقل صدای فارسی");l.addView(test);setContentView(l);tts=new TextToSpeech(this,s->runOnUiThread(()->{ready=s==TextToSpeech.SUCCESS;status.setText(ready?"موتور آماده است":"خطای اتصال موتور");}));test.setOnClickListener(v->{if(!ready)return;int lang=tts.setLanguage(new Locale("fa","IR"));if(lang<0){status.setText("موتور فارسی را پشتیبانی نمی‌کند");return;}int r=tts.speak("سلام، من دستیار هوشمند بناگر هستم",TextToSpeech.QUEUE_FLUSH,null,"test");status.setText(r==TextToSpeech.SUCCESS?"درخواست پخش ارسال شد":"خطای پخش");});}
 protected void onDestroy(){if(tts!=null)tts.shutdown();super.onDestroy();}
}