package ir.banagar.voice;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.webkit.JavaScriptReplyProxy;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.TreeSet;

/** Private, generic local reminders. No client names, task text or network requests. */
final class BanagarNotifications {
    static final int REQUEST_NOTIFICATION = 7815;
    static final String CHANNEL = "banagar_reminders";
    static final String ALARM_ACTION = "ir.banagar.voice.LOCAL_REMINDER";
    private static final String PREFS = "native_reminders_17417";
    private static final int MAX_ALARMS = 24;
    private static final long MAX_FUTURE_MS = 31L * 24L * 60L * 60L * 1000L;
    private final Activity activity;
    private JavaScriptReplyProxy permissionReply;

    BanagarNotifications(Activity activity) { this.activity = activity; createChannel(activity); }
    static void createChannel(Context c) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = c.getSystemService(NotificationManager.class);
            if (m != null) m.createNotificationChannel(new NotificationChannel(CHANNEL, "یادآوری‌های بناگر", NotificationManager.IMPORTANCE_DEFAULT));
        }
    }
    static boolean permitted(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false;
        NotificationManager m = c.getSystemService(NotificationManager.class);
        if (m == null || (Build.VERSION.SDK_INT >= 24 && !m.areNotificationsEnabled())) return false;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = m.getNotificationChannel(CHANNEL);
            if (ch == null || ch.getImportance() == NotificationManager.IMPORTANCE_NONE) return false;
        }
        return true;
    }
    static boolean post(Context c, boolean test) {
        createChannel(c);
        if (!permitted(c)) return false;
        try {
            Intent launch = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent open = PendingIntent.getActivity(c, 7816, launch, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL) : new Notification.Builder(c);
            b.setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle("بناگر")
                .setContentText(test ? "اعلان آزمایشی — دریافت اعلان را بررسی کنید." : "زمان یک یادآوری رسیده است؛ برنامه را باز کنید.")
                .setContentIntent(open).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE);
            if (Build.VERSION.SDK_INT < 26) b.setDefaults(Notification.DEFAULT_ALL);
            c.getSystemService(NotificationManager.class).notify(test ? 7817 : 7818, b.build());
            return true;
        } catch (RuntimeException e) { return false; }
    }
    private static PendingIntent alarm(Context c, int slot, int flags) {
        Intent i = new Intent(c, BanagarReminderReceiver.class).setAction(ALARM_ACTION);
        return PendingIntent.getBroadcast(c, 7900 + slot, i, flags | PendingIntent.FLAG_IMMUTABLE);
    }
    private void cancelAll() {
        AlarmManager a = activity.getSystemService(AlarmManager.class);
        if (a == null) return;
        for (int i = 0; i < MAX_ALARMS; i++) {
            PendingIntent p = alarm(activity, i, PendingIntent.FLAG_NO_CREATE);
            if (p != null) { a.cancel(p); p.cancel(); }
        }
        activity.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove("plan").apply();
    }
    private int replacePlan(JSONArray values) {
        if (values == null || values.length() > MAX_ALARMS) throw new IllegalArgumentException("فهرست یادآوری نامعتبر است");
        long now = System.currentTimeMillis();
        TreeSet<Long> sorted = new TreeSet<>();
        for (int i = 0; i < values.length(); i++) {
            long at = values.optLong(i, -1);
            if (at > now && at - now <= MAX_FUTURE_MS) sorted.add(at);
        }
        cancelAll();
        if (sorted.isEmpty()) return 0;
        if (!permitted(activity)) throw new IllegalStateException("مجوز اعلان یا کانال یادآوری غیرفعال است");
        AlarmManager a = activity.getSystemService(AlarmManager.class);
        if (a == null) throw new IllegalStateException("زمان‌بندی اندروید در دسترس نیست");
        int slot=0;
        try {
            JSONArray applied = new JSONArray();
            for (long at : sorted) {
                // Inexact local alarms; no restricted exact-alarm permission or background microphone.
                a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(activity, slot++, PendingIntent.FLAG_UPDATE_CURRENT));
                applied.put(at);
            }
            activity.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("plan", applied.toString()).apply();
            return slot;
        } catch (RuntimeException e) { cancelAll(); throw e; }
    }
    private int countFuture() {
        try {
            JSONArray a = new JSONArray(activity.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("plan", "[]"));
            int n=0; long now=System.currentTimeMillis();
            for (int i=0;i<a.length();i++) if(a.optLong(i,0)>now) n++;
            return n;
        } catch(Exception e) { return 0; }
    }
    private void reply(JavaScriptReplyProxy proxy, boolean ok, boolean posted, String message) {
        if (proxy == null) return;
        try {
            JSONObject o = new JSONObject(); o.put("type", "nativeNotification"); o.put("ok", ok);
            o.put("granted", permitted(activity)); o.put("scheduled", countFuture()); o.put("posted", posted); o.put("message", message);
            proxy.postMessage(o.toString());
        } catch (Exception ignored) { }
    }
    boolean handle(String action, JSONObject request, JavaScriptReplyProxy proxy) {
        if (!action.startsWith("notification")) return false;
        try {
            switch (action) {
                case "notificationStatus": reply(proxy,true,false,"وضعیت اعلان اندروید"); break;
                case "notificationPermission":
                    if (Build.VERSION.SDK_INT >= 33 && activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                        if (permissionReply != null) { reply(proxy,false,false,"درخواست قبلی در حال اجرا است"); break; }
                        permissionReply=proxy;
                        try { activity.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},REQUEST_NOTIFICATION); }
                        catch(RuntimeException e) { permissionReply=null; reply(proxy,false,false,"درخواست مجوز ناموفق بود"); }
                    } else reply(proxy,permitted(activity),false,permitted(activity)?"اعلان اندروید فعال است":"اعلان بناگر یا کانال یادآوری را در تنظیمات اندروید فعال کنید");
                    break;
                case "notificationTest":
                    boolean posted=post(activity,true); reply(proxy,posted,posted,posted?"اعلان آزمایشی به اندروید تحویل داده شد؛ مشاهده کنید":"ارسال اعلان ممکن نیست؛ مجوز و کانال را بررسی کنید"); break;
                case "notificationPlan":
                    int n=replacePlan(request.optJSONArray("times")); reply(proxy,true,false,n==0?"یادآوری زمان‌بندی‌شده‌ای باقی نماند":"زمان‌بندی محلی ذخیره شد؛ تحویل ممکن است به‌علت مدیریت باتری دیرتر باشد"); break;
                default: reply(proxy,false,false,"فرمان اعلان ناشناخته است");
            }
        } catch (Exception e) { reply(proxy,false,false,"زمان‌بندی یا اعلان ناموفق بود؛ مجوز و تنظیمات دستگاه را بررسی کنید"); }
        return true;
    }
    void permissionResult() {
        JavaScriptReplyProxy p=permissionReply; permissionReply=null;
        reply(p,permitted(activity),false,permitted(activity)?"اعلان اندروید فعال شد":"مجوز اعلان داده نشد یا کانال غیرفعال است");
    }
    void close() { permissionReply=null; }
}
