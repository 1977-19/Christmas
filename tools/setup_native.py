"""One-time customisation of the generated native projects + app icons."""
import glob, os, plistlib, math, random
from PIL import Image, ImageDraw
os.chdir(os.path.join(os.path.dirname(__file__), ".."))

def sub(path, old, new):
    s = open(path).read()
    assert old in s, (path, old)
    open(path, "w").write(s.replace(old, new, 1))

sub("android/app/src/main/AndroidManifest.xml", 'android:name=".MainActivity"',
    'android:name=".MainActivity"\n            android:screenOrientation="sensorLandscape"')

open("android/app/src/main/java/com/christmas/solo/MainActivity.java", "w").write('''package com.christmas.solo;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (!hasFocus) return;
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.statusBars());
    }
}
''')

sub("android/app/build.gradle", "    buildTypes {", '''    signingConfigs {
        debug {
            storeFile file("debug.keystore")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
    }
    buildTypes {''')

p = "ios/App/App/Info.plist"
d = plistlib.load(open(p, "rb"))
d.update({
    "CFBundleDevelopmentRegion": "zh_CN",
    "UIRequiresFullScreen": True,
    "UIStatusBarHidden": True,
    "UIViewControllerBasedStatusBarAppearance": False,
    "UISupportedInterfaceOrientations": ["UIInterfaceOrientationLandscapeRight", "UIInterfaceOrientationLandscapeLeft", "UIInterfaceOrientationPortrait"],
    "NSCameraUsageDescription": "用来拍下你的圣诞照片",
    "NSPhotoLibraryUsageDescription": "用来把照片放进你的圣诞纪念册",
    "NSPhotoLibraryAddUsageDescription": "用来保存你的圣诞纪念卡",
})
plistlib.dump(d, open(p, "wb"))

# ---- icons & splash ----
BG = (20, 46, 38)
def art(size, bg=BG, scale=1.0):
    S = 1024
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0) if bg is None else bg + (255,))
    g = ImageDraw.Draw(im)
    random.seed(25)
    if bg:
        for _ in range(70):
            x, y, r = random.random()*S, random.random()*S, random.uniform(3, 9)
            g.ellipse((x-r, y-r, x+r, y+r), fill=(255, 255, 255, 150))
    P = lambda x, y: (512 + (x-512)*scale, 512 + (y-512)*scale)
    g.rectangle((*P(472, 730), *P(552, 850)), fill=(122, 74, 42))
    for top, bottom, half in ((440, 760, 300), (320, 600, 240), (220, 440, 175)):
        g.polygon([P(512, top), P(512-half, bottom), P(512+half, bottom)], fill=(47, 142, 96))
    for x, y, c in ((430,690,(232,66,66)),(600,710,(245,205,90)),(520,570,(232,66,66)),(440,520,(110,190,255)),(585,500,(245,205,90)),(512,380,(232,66,66)),(330,740,(245,205,90)),(690,735,(110,190,255))):
        g.ellipse((*P(x-30, y-30), *P(x+30, y+30)), fill=c)
    pts = []
    for i in range(10):
        a = -math.pi/2 + i*math.pi/5; r = 50 if i % 2 else 112
        pts.append(P(512 + math.cos(a)*r, 210 + math.sin(a)*r))
    g.polygon(pts, fill=(255, 215, 90))
    return im.resize((size, size), Image.LANCZOS)

res = "android/app/src/main/res"
for f in glob.glob(res + "/mipmap-*/ic_launcher*.png"):
    size = Image.open(f).width
    if "foreground" in f: art(size, None, .68).save(f)
    else: art(size).convert("RGB").save(f)
for f in glob.glob(res + "/values/ic_launcher_background.xml"):
    open(f, "w").write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#142E26</color>\n</resources>\n')
def splash(path):
    w, h = Image.open(path).size
    c = Image.new("RGB", (w, h), BG)
    s = int(min(w, h)*.45); a = art(s, None)
    c.paste(a, ((w-s)//2, (h-s)//2), a); c.save(path)
for f in glob.glob(res + "/drawable*/splash.png") + glob.glob("ios/App/App/Assets.xcassets/Splash.imageset/*.png"):
    splash(f)
for f in glob.glob("ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png"):
    art(Image.open(f).width).convert("RGB").save(f)
art(512).convert("RGB").save("www/icon.png")
