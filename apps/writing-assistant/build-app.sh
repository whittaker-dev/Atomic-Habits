#!/bin/zsh
# Builds build/WritingAssistant.app. SwiftPM only produces a bare binary; a menu bar app
# needs a bundle with Info.plist (LSUIElement) to stay out of the Dock.
set -euo pipefail
cd "$(dirname "$0")"

swift build -c release

APP=build/WritingAssistant.app
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS"
cp .build/release/WritingAssistant "$APP/Contents/MacOS/"
cp Info.plist "$APP/Contents/"
# Ad-hoc signature: enough to run locally. macOS ties the Accessibility grant to this
# signature, so after a rebuild you may need to toggle the permission off and on again.
codesign --force --sign - "$APP"

echo "Built $APP"
