import ActivityKit
import Foundation

/// App 和小组件扩展共用的数据结构
@available(iOS 16.2, *)
struct XmasAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var icon: String
        var title: String
        var target: Date      // 进行中=结束时间；未开始=开始时间
        var running: Bool
        var next: String
    }
}
