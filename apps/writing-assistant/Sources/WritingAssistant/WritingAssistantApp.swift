import AppKit
import SwiftUI

@main
struct WritingAssistantApp: App {
    @NSApplicationDelegateAdaptor private var appDelegate: AppDelegate

    var body: some Scene {
        MenuBarExtra("Trợ lý viết", systemImage: "sparkles") {
            MenuContent(assistant: appDelegate.assistant)
        }
    }
}

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate {
    let assistant = Assistant()

    func applicationDidFinishLaunching(_ notification: Notification) {
        assistant.start()
    }
}

private struct MenuContent: View {
    let assistant: Assistant

    var body: some View {
        Button("Mở trợ lý viết (\(Assistant.shortcutLabel))") { assistant.summon() }
        if !assistant.hotKeyRegistered {
            Text("Phím tắt \(Assistant.shortcutLabel) đang bị app khác dùng")
        }
        if !SelectionBridge.canControlOtherApps {
            Button("Cấp quyền Accessibility…") { SelectionBridge.requestPermission() }
        }
        Divider()
        Button("Thoát") { NSApp.terminate(nil) }
            .keyboardShortcut("q")
    }
}
