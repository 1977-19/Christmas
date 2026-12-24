"""One-time: adds the Live Activity widget extension and native files to the Xcode project."""
import os, plistlib, re
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
P = "ios/App/App.xcodeproj/project.pbxproj"
s = open(P).read()

def uid(n): return "C0FFEE00000000000000%04X" % n
def after(marker, text):
    global s
    assert marker in s, marker
    s = s.replace(marker, marker + text, 1)

PLUGIN, MAINVC, ATTR, WIDGET, PLIST, APPEX, GROUP = [uid(i) for i in range(1, 8)]
B_PLUGIN, B_MAINVC, B_ATTR_APP, B_ATTR_W, B_WIDGET, B_EMBED = [uid(i) for i in range(11, 17)]
TARGET, SRC, FW, RES, EMBED, DEP, PROXY, CFGLIST, DEBUG, RELEASE = [uid(i) for i in range(21, 31)]

build = [(B_PLUGIN, PLUGIN, "XmasLivePlugin.swift"), (B_MAINVC, MAINVC, "MainViewController.swift"),
         (B_ATTR_APP, ATTR, "XmasAttributes.swift"), (B_ATTR_W, ATTR, "XmasAttributes.swift"), (B_WIDGET, WIDGET, "XmasWidget.swift")]
after("/* Begin PBXBuildFile section */\n", "".join(
    f"\t\t{b} /* {n} */ = {{isa = PBXBuildFile; fileRef = {f}; }};\n" for b, f, n in build) +
    f"\t\t{B_EMBED} /* XmasWidget.appex */ = {{isa = PBXBuildFile; fileRef = {APPEX}; settings = {{ATTRIBUTES = (RemoveHeadersOnCopy, ); }}; }};\n")

refs = [(PLUGIN, "XmasLivePlugin.swift", "sourcecode.swift"), (MAINVC, "MainViewController.swift", "sourcecode.swift"),
        (ATTR, "XmasAttributes.swift", "sourcecode.swift"), (WIDGET, "XmasWidget.swift", "sourcecode.swift"), (PLIST, "Info.plist", "text.plist.xml")]
after("/* Begin PBXFileReference section */\n", "".join(
    f'\t\t{i} /* {n} */ = {{isa = PBXFileReference; lastKnownFileType = {t}; path = {n}; sourceTree = "<group>"; }};\n' for i, n, t in refs) +
    f'\t\t{APPEX} /* XmasWidget.appex */ = {{isa = PBXFileReference; explicitFileType = "wrapper.app-extension"; includeInIndex = 0; path = XmasWidget.appex; sourceTree = BUILT_PRODUCTS_DIR; }};\n')

after("/* Begin PBXGroup section */\n",
      f'\t\t{GROUP} = {{isa = PBXGroup; children = ({ATTR}, {WIDGET}, {PLIST}, ); path = XmasWidget; sourceTree = "<group>"; }};\n')
after("504EC3061FED79650016851F /* App */,\n", f"\t\t\t\t{GROUP},\n")
after("504EC3041FED79650016851F /* App.app */,\n", f"\t\t\t\t{APPEX},\n")
after("504EC3071FED79650016851F /* AppDelegate.swift */,\n", f"\t\t\t\t{PLUGIN},\n\t\t\t\t{MAINVC},\n")
after("504EC3081FED79650016851F /* AppDelegate.swift in Sources */,\n", f"\t\t\t\t{B_PLUGIN},\n\t\t\t\t{B_MAINVC},\n\t\t\t\t{B_ATTR_APP},\n")

after("504EC3021FED79650016851F /* Resources */,\n", f"\t\t\t\t{EMBED},\n")
s = s.replace("dependencies = (\n\t\t\t);\n\t\t\tname = App;", f"dependencies = (\n\t\t\t\t{DEP},\n\t\t\t);\n\t\t\tname = App;", 1)
assert DEP in s

after("/* Begin PBXNativeTarget section */\n", f"""\t\t{TARGET} /* XmasWidget */ = {{
\t\t\tisa = PBXNativeTarget;
\t\t\tbuildConfigurationList = {CFGLIST};
\t\t\tbuildPhases = ({SRC}, {FW}, {RES}, );
\t\t\tbuildRules = ();
\t\t\tdependencies = ();
\t\t\tname = XmasWidget;
\t\t\tproductName = XmasWidget;
\t\t\tproductReference = {APPEX};
\t\t\tproductType = "com.apple.product-type.app-extension";
\t\t}};
""")
after("targets = (\n\t\t\t\t504EC3031FED79650016851F /* App */,\n", f"\t\t\t\t{TARGET},\n")

extra = f"""
/* Begin PBXCopyFilesBuildPhase section */
\t\t{EMBED} = {{isa = PBXCopyFilesBuildPhase; buildActionMask = 2147483647; dstPath = ""; dstSubfolderSpec = 13; files = ({B_EMBED}, ); name = "Embed Foundation Extensions"; runOnlyForDeploymentPostprocessing = 0; }};
/* End PBXCopyFilesBuildPhase section */

/* Begin PBXContainerItemProxy section */
\t\t{PROXY} = {{isa = PBXContainerItemProxy; containerPortal = 504EC2FC1FED79650016851F; proxyType = 1; remoteGlobalIDString = {TARGET}; remoteInfo = XmasWidget; }};
/* End PBXContainerItemProxy section */

/* Begin PBXTargetDependency section */
\t\t{DEP} = {{isa = PBXTargetDependency; target = {TARGET}; targetProxy = {PROXY}; }};
/* End PBXTargetDependency section */

/* Begin PBXFileReference section */"""
s = s.replace("\n/* Begin PBXFileReference section */", extra, 1)
after("/* Begin PBXSourcesBuildPhase section */\n",
      f"\t\t{SRC} = {{isa = PBXSourcesBuildPhase; buildActionMask = 2147483647; files = ({B_ATTR_W}, {B_WIDGET}, ); runOnlyForDeploymentPostprocessing = 0; }};\n")
after("/* Begin PBXFrameworksBuildPhase section */\n",
      f"\t\t{FW} = {{isa = PBXFrameworksBuildPhase; buildActionMask = 2147483647; files = (); runOnlyForDeploymentPostprocessing = 0; }};\n")
after("/* Begin PBXResourcesBuildPhase section */\n",
      f"\t\t{RES} = {{isa = PBXResourcesBuildPhase; buildActionMask = 2147483647; files = (); runOnlyForDeploymentPostprocessing = 0; }};\n")

def cfg(i, name):
    opt = "-Onone" if name == "Debug" else "-O"
    return f"""\t\t{i} /* {name} */ = {{
\t\t\tisa = XCBuildConfiguration;
\t\t\tbuildSettings = {{
\t\t\t\tAPPLICATION_EXTENSION_API_ONLY = YES;
\t\t\t\tCODE_SIGN_STYLE = Automatic;
\t\t\t\tCURRENT_PROJECT_VERSION = 2;
\t\t\t\tINFOPLIST_FILE = XmasWidget/Info.plist;
\t\t\t\tIPHONEOS_DEPLOYMENT_TARGET = 16.2;
\t\t\t\tLD_RUNPATH_SEARCH_PATHS = "$(inherited) @executable_path/Frameworks @executable_path/../../Frameworks";
\t\t\t\tMARKETING_VERSION = 1.1;
\t\t\t\tPRODUCT_BUNDLE_IDENTIFIER = com.christmas.solo.widget;
\t\t\t\tPRODUCT_NAME = "$(TARGET_NAME)";
\t\t\t\tSKIP_INSTALL = YES;
\t\t\t\tSWIFT_OPTIMIZATION_LEVEL = "{opt}";
\t\t\t\tSWIFT_VERSION = 5.0;
\t\t\t\tTARGETED_DEVICE_FAMILY = "1,2";
\t\t\t}};
\t\t\tname = {name};
\t\t}};
"""
after("/* Begin XCBuildConfiguration section */\n", cfg(DEBUG, "Debug") + cfg(RELEASE, "Release"))
after("/* Begin XCConfigurationList section */\n",
      f"\t\t{CFGLIST} = {{isa = XCConfigurationList; buildConfigurations = ({DEBUG}, {RELEASE}, ); defaultConfigurationIsVisible = 0; defaultConfigurationName = Release; }};\n")

# app version
s = re.sub(r"(CURRENT_PROJECT_VERSION = )1;", r"\g<1>2;", s).replace("MARKETING_VERSION = 1.0;", "MARKETING_VERSION = 1.1;")
open(P, "w").write(s)

q = "ios/App/App/Info.plist"
d = plistlib.load(open(q, "rb")); d["NSSupportsLiveActivities"] = True; plistlib.dump(d, open(q, "wb"))
sb = "ios/App/App/Base.lproj/Main.storyboard"
t = open(sb).read()
old = 'customClass="CAPBridgeViewController" customModule="Capacitor"'
assert old in t
open(sb, "w").write(t.replace(old, 'customClass="MainViewController" customModule="App" customModuleProvider="target"'))
