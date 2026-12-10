import AppKit
import ApplicationServices
import Carbon.HIToolbox

/// Reads the selection from, and pastes into, whatever app the user was in, by sending it
/// ⌘C and ⌘V. Sending keystrokes to other apps needs the Accessibility permission; without
/// it the assistant only reads the clipboard and leaves pasting to the user.
@MainActor
enum SelectionBridge {
    static var canControlOtherApps: Bool { AXIsProcessTrusted() }

    /// Shows the system prompt that leads to System Settings › Privacy › Accessibility.
    static func requestPermission() {
        // The string value of kAXTrustedCheckOptionPrompt; the constant itself is a
        // mutable global that Swift 6 refuses to read.
        let options = ["AXTrustedCheckOptionPrompt": true] as CFDictionary
        AXIsProcessTrustedWithOptions(options)
    }

    /// The selected text in the frontmost app. If nothing is selected (⌘C changes nothing)
    /// or there is no permission, this is whatever was already on the clipboard.
    static func copySelection() async -> String? {
        let pasteboard = NSPasteboard.general
        if canControlOtherApps {
            let before = pasteboard.changeCount
            press(kVK_ANSI_C)
            // The other app copies on its own schedule; wait up to ~300 ms for it.
            for _ in 0..<10 where pasteboard.changeCount == before {
                try? await Task.sleep(for: .milliseconds(30))
            }
        }
        return pasteboard.string(forType: .string)
    }

    /// Puts `text` on the clipboard and, with permission, pastes it into `app` over the
    /// selection that was copied from it.
    static func paste(_ text: String, into app: NSRunningApplication?) async {
        let pasteboard = NSPasteboard.general
        pasteboard.clearContents()
        pasteboard.setString(text, forType: .string)

        guard canControlOtherApps, let app else { return }
        app.activate()
        // ⌘V sent before the app is frontmost again would land in our own panel.
        try? await Task.sleep(for: .milliseconds(200))
        press(kVK_ANSI_V)
    }

    private static func press(_ key: Int) {
        let source = CGEventSource(stateID: .hidSystemState)
        for isDown in [true, false] {
            let event = CGEvent(keyboardEventSource: source, virtualKey: CGKeyCode(key), keyDown: isDown)
            // Explicit flags, so the ⌃⌥ the user may still be holding from the shortcut
            // does not turn ⌘C into ⌃⌥⌘C.
            event?.flags = .maskCommand
            event?.post(tap: .cghidEventTap)
        }
    }
}
