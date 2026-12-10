import AppKit
import SwiftUI

/// Floating window that holds `AssistantView`, shown over whatever app is in front.
final class AssistantPanel: NSPanel {
    init(assistant: Assistant) {
        super.init(
            contentRect: NSRect(x: 0, y: 0, width: 560, height: 540),
            // Non-activating, like Spotlight: since macOS 14 the system may refuse to make a
            // background app active, and this panel must still come up and take typing.
            styleMask: [.titled, .closable, .resizable, .nonactivatingPanel],
            backing: .buffered,
            defer: false
        )
        title = "Trợ lý viết"
        level = .floating
        // NSPanel hides itself whenever its app is not active, which for this app is
        // nearly always; with the default the panel vanished the moment it appeared.
        hidesOnDeactivate = false
        isReleasedWhenClosed = false
        contentView = NSHostingView(rootView: AssistantView(assistant: assistant))
    }

    func show() {
        center()
        makeKeyAndOrderFront(nil)
    }

    override var canBecomeKey: Bool { true }
}

struct AssistantView: View {
    @Bindable var assistant: Assistant

    private let columns = Array(repeating: GridItem(.flexible()), count: 3)
    private var hasInput: Bool { !assistant.input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
    private var hasOutput: Bool { !assistant.output.isEmpty && !assistant.isWriting }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            TextEditor(text: $assistant.input)
                .font(.body)
                .scrollContentBackground(.hidden)
                .padding(8)
                .frame(minHeight: 110)
                .background(.quaternary.opacity(0.5), in: .rect(cornerRadius: 8))

            LazyVGrid(columns: columns, spacing: 8) {
                ForEach(Array(WritingTask.allCases.enumerated()), id: \.element) { index, task in
                    Button {
                        assistant.run(task)
                    } label: {
                        Label(task.title, systemImage: task.symbol)
                            .frame(maxWidth: .infinity)
                    }
                    .controlSize(.large)
                    .keyboardShortcut(KeyEquivalent(Character("\(index + 1)")), modifiers: .command)
                    .help("⌘\(index + 1)")
                    .disabled(!hasInput)
                }
            }

            ScrollView {
                Text(assistant.output)
                    .textSelection(.enabled)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            .padding(8)
            .frame(minHeight: 170)
            .background(.quaternary.opacity(0.5), in: .rect(cornerRadius: 8))

            if let error = assistant.error {
                Text(error)
                    .foregroundStyle(.red)
            }

            HStack {
                if assistant.isWriting {
                    ProgressView().controlSize(.small)
                    Text("Đang viết…").foregroundStyle(.secondary)
                } else if !assistant.canPaste {
                    Text("Cấp quyền Accessibility để tự lấy và dán văn bản.")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                } else {
                    Text("Bôi đen văn bản ở app bất kỳ rồi bấm \(Assistant.shortcutLabel).")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Button("Đóng") { assistant.close() }
                    .keyboardShortcut(.cancelAction)
                Button("Sao chép") { assistant.copyOutput() }
                    .keyboardShortcut("c", modifiers: [.command, .shift])
                    .disabled(!hasOutput)
                if assistant.canPaste {
                    Button("Thay thế") { assistant.replaceSelection() }
                        .keyboardShortcut(.return, modifiers: .command)
                        .buttonStyle(.borderedProminent)
                        .disabled(!hasOutput)
                }
            }
        }
        .padding(16)
    }
}
