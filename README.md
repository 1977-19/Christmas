# 我的圣诞 🎄

一个人过平安夜和圣诞节的横屏 App：实拍圣诞照片场景、圣诞音乐盒、两天的活动打卡（每完成一项亮一盏灯）、免费公版圣诞片、新年目标与时间胶囊。

## 下载安装

到本仓库的 **Releases** 页面下载。

**安卓**：下载 `Christmas.apk`，打开后按提示允许「安装未知应用」。

**iPhone**：`Christmas-unsigned.ipa` 没有签名，不能直接点开安装。
1. 在电脑上装 [Sideloadly](https://sideloadly.io)（或用 AltStore）。
2. 手机连电脑，把 IPA 拖进去，用你自己的 Apple ID 签名安装。
3. 手机「设置 → 通用 → VPN 与设备管理」里信任该开发者；按提示打开「开发者模式」。
安装时**保留 App 扩展**（不要勾选 Remove app extensions），灵动岛靠它显示。
4. 免费 Apple ID 签名 7 天后失效，重新安装一次即可。重装前不要删除 App，记录才能保留（也可以先在「新年」页导出）。

## 内容说明

- 计划全文：[`圣诞计划.txt`](圣诞计划.txt)
- 音乐：公版旋律（平安夜、铃儿响叮当等），由 `tools/make_audio.py` 原创编曲合成。
- 照片：维基共享资源的实拍照片，第一次打开时下载到手机；作者与授权见 `www/js/data.js` 和 App「音乐」页底部。
- 灵动岛／锁屏：iOS 实时活动（`ios/App/XmasWidget`）。安卓：通知栏常驻倒计时。
- 电影：链接到 Internet Archive 上标注或通常认定为公版的老片（以美国版权状态为准）。《小鬼当家》仍受版权保护，只给正版入口。
- 记录只保存在手机本地。

## 参考研究

Kasser & Sheldon (2002) *What makes for a merry Christmas?* · Vohs et al. (2013) 仪式与享受 · Liu et al. (2022) 主动问候 · Oscarsson et al. (2020) 趋近型新年目标 · Seligman et al. (2005) 三件好事 · Sturm et al. (2020) 敬畏散步 · Diehl et al. (2016) 拍照与投入 · Van Boven & Ashworth (2007) 期待。
这些是一般性研究结论，不保证对每个人都有同样效果。

## 自己修改

内容都在 `www/js/data.js`。改完推送到 `main`，GitHub Actions 会自动打包新版本。
`android/app/debug.keystore` 是通用的调试签名（密码 `android`），放进仓库是为了让新版本能覆盖安装。
