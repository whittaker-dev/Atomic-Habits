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

    // A menu bar app has no window, so opening it from Finder looked like nothing
    // happened. Show the panel on launch and whenever the app is opened again.
    func applicationDidFinishLaunching(_ notification: Notification) {
        assistant.start()
        assistant.open()
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        assistant.open()
        return false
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
