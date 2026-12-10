#!/bin/zsh
# Builds build/WritingAssistant.app and build/WritingAssistant.dmg. SwiftPM only produces a
# bare binary; a menu bar app needs a bundle with Info.plist (LSUIElement) to stay out of the Dock.
set -euo pipefail
cd "$(dirname "$0")"

swift build -c release

APP=build/WritingAssistant.app
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp .build/release/WritingAssistant "$APP/Contents/MacOS/"
cp Info.plist "$APP/Contents/"
cp Assets/AppIcon.icns "$APP/Contents/Resources/"
# Ad-hoc signature: enough to run locally. macOS ties the Accessibility grant to this
# signature, so after a rebuild you may need to toggle the permission off and on again.
codesign --force --sign - "$APP"

# Disk image with the usual drag-to-Applications layout.
DMG=build/WritingAssistant.dmg
STAGING=build/dmg
rm -rf "$STAGING" "$DMG"
mkdir -p "$STAGING"
cp -R "$APP" "$STAGING/"
ln -s /Applications "$STAGING/Applications"
hdiutil create -quiet -volname "Writing Assistant" -srcfolder "$STAGING" -format UDZO "$DMG"
rm -rf "$STAGING"

echo "Built $APP and $DMG"
