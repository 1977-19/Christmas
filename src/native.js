import { Capacitor } from '@capacitor/core';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { LocalNotifications } from '@capacitor/local-notifications';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { Browser } from '@capacitor/browser';
import { Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { App } from '@capacitor/app';

// 在普通浏览器里不定义 Native，页面自动走网页版逻辑
if (Capacitor.isNativePlatform()) {
  window.Native = { ScreenOrientation, LocalNotifications, KeepAwake, Browser, Filesystem, Share, App };
}
