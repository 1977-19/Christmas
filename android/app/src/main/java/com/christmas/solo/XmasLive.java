package com.christmas.solo;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** 通知栏常驻卡片：显示当前活动和倒计时，到点自动换下一项 */
final class XmasLive {
    private static final String CHANNEL = "xmas_live";
    private static final String PREFS = "xmas_live";
    private static final int ID = 7001;

    static void save(Context c, String items) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("items", items).apply();
    }

    static void stop(Context c) {
        save(c, "[]");
        NotificationManagerCompat.from(c).cancel(ID);
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(alarm(c));
    }

    private static PendingIntent alarm(Context c) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, XmasReceiver.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void render(Context c) {
        try {
            JSONArray items = new JSONArray(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("items", "[]"));
            long now = System.currentTimeMillis();
            int i = 0;
            while (i < items.length() && items.getJSONObject(i).getLong("end") <= now) i++;
            if (i == items.length()) { stop(c); return; }

            JSONObject item = items.getJSONObject(i);
            boolean running = item.getLong("start") <= now;
            long target = item.getLong(running ? "end" : "start");
            String next = "";
            if (i + 1 < items.length()) {
                JSONObject n = items.getJSONObject(i + 1);
                next = "下一项 " + new SimpleDateFormat("HH:mm", Locale.CHINA).format(new Date(n.getLong("start"))) + " " + n.getString("title");
            }

            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "当前活动", NotificationManager.IMPORTANCE_DEFAULT);
                ch.setSound(null, null);
                c.getSystemService(NotificationManager.class).createNotificationChannel(ch);
            }
            PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
                    .setSmallIcon(R.drawable.ic_stat_xmas)
                    .setContentTitle(item.getString("icon") + " " + item.getString("title"))
                    .setContentText((running ? "进行中 · " : "马上开始 · ") + next)
                    .setContentIntent(open)
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setShowWhen(true)
                    .setWhen(target)
                    .setUsesChronometer(true)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);
            if (Build.VERSION.SDK_INT >= 24) b.setChronometerCountDown(true);
            // Android 16 的「实时更新」：在状态栏显示小胶囊
            b.getExtras().putBoolean("android.requestPromotedOngoing", true);
            Notification n = b.build();
            NotificationManagerCompat.from(c).notify(ID, n);

            ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE))
                    .setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, target + 1000, alarm(c));
        } catch (SecurityException e) {
            // 没有通知权限
        } catch (Exception e) {
            android.util.Log.w("XmasLive", e);
        }
    }
}
