import ActivityKit
import Capacitor
import Foundation

/// 把当前活动显示到灵动岛和锁屏（实时活动）
@objc(XmasLivePlugin)
public class XmasLivePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "XmasLivePlugin"
    public let jsName = "XmasLive"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]

    @objc func show(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else {
            call.resolve(["ok": false, "reason": "灵动岛需要 iOS 16.2 以上"])
            return
        }
        guard ActivityAuthorizationInfo().areActivitiesEnabled else {
            call.resolve(["ok": false, "reason": "请到 设置 → 我的圣诞 打开「实时活动」"])
            return
        }
        let items = call.getArray("items", JSObject.self) ?? []
        let now = Date()
        func date(_ o: JSObject, _ key: String) -> Date {
            Date(timeIntervalSince1970: ((o[key] as? NSNumber)?.doubleValue ?? 0) / 1000)
        }
        guard let i = items.firstIndex(where: { date($0, "end") > now }) else {
            call.resolve(["ok": true])
            return
        }
        let item = items[i]
        let running = date(item, "start") <= now
        let target = date(item, running ? "end" : "start")
        var next = ""
        if i + 1 < items.count {
            let f = DateFormatter()
            f.dateFormat = "HH:mm"
            next = "\(f.string(from: date(items[i + 1], "start"))) \(items[i + 1]["title"] as? String ?? "")"
        }
        let state = XmasAttributes.ContentState(
            icon: item["icon"] as? String ?? "🎄",
            title: item["title"] as? String ?? "圣诞时间",
            target: target, running: running, next: next)
        let content = ActivityContent(state: state, staleDate: target)

        Task {
            let alive = Activity<XmasAttributes>.activities.first {
                $0.activityState == .active || $0.activityState == .stale
            }
            if let activity = alive {
                await activity.update(content)
                call.resolve(["ok": true])
                return
            }
            do {
                _ = try Activity.request(attributes: XmasAttributes(), content: content, pushType: nil)
                call.resolve(["ok": true])
            } catch {
                call.resolve(["ok": false, "reason": "灵动岛没开成功：\(error.localizedDescription)"])
            }
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else { call.resolve(); return }
        Task {
            for activity in Activity<XmasAttributes>.activities {
                await activity.end(nil, dismissalPolicy: .immediate)
            }
            call.resolve()
        }
    }
}
