package com.christmas.solo;

import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "XmasLive")
public class XmasLivePlugin extends Plugin {
    @PluginMethod
    public void show(PluginCall call) {
        JSArray items = call.getArray("items", new JSArray());
        JSObject result = new JSObject();
        boolean allowed = NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
        result.put("ok", allowed);
        if (!allowed) result.put("reason", "请在系统设置里打开「我的圣诞」的通知权限");
        XmasLive.save(getContext(), items.toString());
        XmasLive.render(getContext());
        call.resolve(result);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        XmasLive.stop(getContext());
        call.resolve();
    }
}
