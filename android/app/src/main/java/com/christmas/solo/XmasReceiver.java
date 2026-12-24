package com.christmas.solo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class XmasReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        XmasLive.render(context);
    }
}
