// swift-tools-version: 6.2
import PackageDescription

let package = Package(
    name: "WritingAssistant",
    // FoundationModels (Apple's on-device model) only exists on macOS 26 and later.
    platforms: [.macOS(.v26)],
    targets: [
        .executableTarget(name: "WritingAssistant"),
        .testTarget(name: "WritingAssistantTests", dependencies: ["WritingAssistant"]),
    ]
)
