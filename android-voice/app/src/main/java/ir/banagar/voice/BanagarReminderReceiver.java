package ir.banagar.voice;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Non-exported receiver for app-scheduled, privacy-preserving reminders. */
public final class BanagarReminderReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (intent != null && BanagarNotifications.ALARM_ACTION.equals(intent.getAction()))
            BanagarNotifications.post(context, false);
    }
}
