import AppKit
import Carbon.HIToolbox
import Observation

/// State and flow of the assistant: shortcut → copy the selection → pick a task →
/// stream the result → copy it or paste it back.
@MainActor @Observable
final class Assistant {
    var input = ""
    var output = ""
    var error: String?
    var isWriting = false
    private(set) var canPaste = false
    private(set) var hotKeyRegistered = false

    @ObservationIgnored private var hotKey: HotKey?
    @ObservationIgnored private var sourceApp: NSRunningApplication?
    @ObservationIgnored private var job: Task<Void, Never>?
    // Created on first use: an NSPanel cannot be built before NSApplication is running.
    @ObservationIgnored private lazy var panel = AssistantPanel(assistant: self)

    static let shortcutLabel = "⌃⌥W"

    func start() {
        hotKey = HotKey(keyCode: kVK_ANSI_W, modifiers: controlKey | optionKey) { [weak self] in
            self?.summon()
        }
        hotKeyRegistered = hotKey != nil
    }

    func summon() {
        // Pressing the shortcut while typing in the panel just keeps it there; ⌘C would
        // otherwise copy from the panel itself. (The panel never makes this app frontmost,
        // so frontmostApplication cannot tell us this.)
        guard !panel.isKeyWindow else {
            panel.show()
            return
        }
        Task {
            sourceApp = NSWorkspace.shared.frontmostApplication
            canPaste = SelectionBridge.canControlOtherApps
            // Copy before the panel takes focus, while the other app still owns the selection.
            input = await SelectionBridge.copySelection() ?? ""
            output = ""
            error = Writer.unavailableReason
            panel.show()
        }
    }

    /// Opens the panel without touching another app's selection: used when the app itself
    /// is opened from Finder, where ⌘C would copy the selected files.
    func open() {
        sourceApp = nil
        canPaste = SelectionBridge.canControlOtherApps
        error = Writer.unavailableReason
        panel.show()
    }

    func run(_ task: WritingTask) {
        job?.cancel()
        let text = input
        job = Task {
            isWriting = true
            error = nil
            output = ""
            defer { isWriting = false }
            do {
                output = try await Writer.write(task, text: text) { [weak self] partial in
                    self?.output = partial
                }
            } catch is CancellationError {
                // A newer task replaced this one; its output is already on screen.
            } catch {
                self.error = Writer.message(for: error)
            }
        }
    }

    func copyOutput() {
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(output, forType: .string)
    }

    func replaceSelection() {
        let text = output
        close()
        Task { await SelectionBridge.paste(text, into: sourceApp) }
    }

    func close() {
        job?.cancel()
        panel.orderOut(nil)
    }
}
