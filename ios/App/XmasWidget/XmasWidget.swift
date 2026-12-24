import ActivityKit
import SwiftUI
import WidgetKit

@main
struct XmasWidgetBundle: WidgetBundle {
    var body: some Widget { XmasLiveActivity() }
}

private let gold = Color(red: 0.95, green: 0.80, blue: 0.45)
private let pine = Color(red: 0.08, green: 0.20, blue: 0.16)

private struct Countdown: View {
    let target: Date
    var body: some View {
        Text(timerInterval: Date()...max(Date(), target), countsDown: true)
            .monospacedDigit()
            .multilineTextAlignment(.trailing)
            .foregroundColor(gold)
    }
}

struct XmasLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: XmasAttributes.self) { context in
            let s = context.state
            HStack(spacing: 12) {
                Text(s.icon).font(.system(size: 34))
                VStack(alignment: .leading, spacing: 3) {
                    Text(context.isStale ? "时间到啦，点开看下一项" : (s.running ? "现在" : "马上开始"))
                        .font(.caption).foregroundColor(gold)
                    Text(s.title).font(.headline).foregroundColor(.white).lineLimit(1)
                    if !s.next.isEmpty {
                        Text("下一项 \(s.next)").font(.caption2).foregroundColor(.white.opacity(0.7)).lineLimit(1)
                    }
                }
                Spacer()
                Countdown(target: s.target).font(.title3).frame(width: 88)
            }
            .padding(14)
            .activityBackgroundTint(pine)
            .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            let s = context.state
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) { Text(s.icon).font(.largeTitle) }
                DynamicIslandExpandedRegion(.trailing) { Countdown(target: s.target).frame(width: 80) }
                DynamicIslandExpandedRegion(.center) { Text(s.title).font(.headline).lineLimit(2) }
                DynamicIslandExpandedRegion(.bottom) {
                    Text(context.isStale ? "时间到啦，点开看下一项" : (s.next.isEmpty ? "圣诞快乐" : "下一项 \(s.next)"))
                        .font(.caption).foregroundColor(gold)
                }
            } compactLeading: {
                Text(s.icon)
            } compactTrailing: {
                Countdown(target: s.target).frame(width: 56)
            } minimal: {
                Text(s.icon)
            }
        }
    }
}
