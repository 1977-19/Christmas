import { Capacitor, registerPlugin } from '@capacitor/core';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { LocalNotifications } from '@capacitor/local-notifications';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { Browser } from '@capacitor/browser';
import { Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { App } from '@capacitor/app';

// 在普通浏览器里不定义 Native，页面自动走网页版逻辑
if (Capacitor.isNativePlatform()) {
  const XmasLive = registerPlugin('XmasLive'); // 自己写的原生插件：灵动岛 / 常驻通知
  window.Native = { XmasLive, convert: u => Capacitor.convertFileSrc(u), ScreenOrientation, LocalNotifications, KeepAwake, Browser, Filesystem, Share, App };
}
