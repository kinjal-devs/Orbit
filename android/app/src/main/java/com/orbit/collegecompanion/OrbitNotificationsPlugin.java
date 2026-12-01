package com.orbit.collegecompanion;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(
    name = "OrbitNotifications",
    permissions = {
        @Permission(
            alias = "notifications",
            strings = { Manifest.permission.POST_NOTIFICATIONS }
        )
    }
)
public class OrbitNotificationsPlugin extends Plugin {
    private static final String CHANNEL_ID = "orbit_notifications";

    @PluginMethod
    public void showNotification(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && !hasPermission("notifications")) {
            requestPermissionForAlias("notifications", call, "notificationPermissionCallback");
            return;
        }
        postNotification(call);
    }

    @PermissionCallback
    private void notificationPermissionCallback(PluginCall call) {
        if (hasPermission("notifications")) {
            postNotification(call);
        } else {
            call.reject("Notification permission was not granted.");
        }
    }

    private void postNotification(PluginCall call) {
        String title = call.getString("title", "ORBIT");
        String message = call.getString("message", "You have a new update.");

        Context context = getContext();
        createChannel(context);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true);

        int notificationId = (int) (System.currentTimeMillis() & 0x7fffffff);
        try {
            NotificationManagerCompat.from(context).notify(notificationId, builder.build());
            JSObject result = new JSObject();
            result.put("sent", true);
            call.resolve(result);
        } catch (SecurityException error) {
            call.reject("Android blocked the notification. Check notification permission.", error);
        }
    }

    private void createChannel(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "ORBIT reminders",
                NotificationManager.IMPORTANCE_DEFAULT
            );
            channel.setDescription("Study reminders and updates from ORBIT");
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }
}