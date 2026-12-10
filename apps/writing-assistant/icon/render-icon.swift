// Draws the 1024×1024 app icon to the PNG path given as the only argument.
// Run through make-icon.sh, which turns it into Assets/AppIcon.icns.
import AppKit

let canvas = 1024.0
let image = NSImage(size: NSSize(width: canvas, height: canvas), flipped: false) { _ in
    // Apple's macOS icon grid: an 824 pt rounded square centred in the canvas. Keeping to it
    // stops macOS 26 from shrinking the icon into a grey frame.
    let body = NSRect(x: 100, y: 100, width: 824, height: 824)
    let shape = NSBezierPath(roundedRect: body, xRadius: 185, yRadius: 185)

    NSGraphicsContext.saveGraphicsState()
    let shadow = NSShadow()
    shadow.shadowColor = .black.withAlphaComponent(0.3)
    shadow.shadowOffset = NSSize(width: 0, height: -12)
    shadow.shadowBlurRadius = 24
    shadow.set()
    NSColor.black.setFill()
    shape.fill()
    NSGraphicsContext.restoreGraphicsState()

    let indigo = NSColor(srgbRed: 0.31, green: 0.27, blue: 0.90, alpha: 1)
    let violet = NSColor(srgbRed: 0.66, green: 0.33, blue: 0.97, alpha: 1)
    NSGradient(starting: violet, ending: indigo)!.draw(in: shape, angle: -60)
    // Soft light from the top, so the flat gradient does not look like a sticker.
    NSGradient(starting: .white.withAlphaComponent(0.18), ending: .clear)!.draw(in: shape, angle: -90)

    func drawSymbol(_ name: String, pointSize: CGFloat, color: NSColor, centre: NSPoint) {
        let config = NSImage.SymbolConfiguration(pointSize: pointSize, weight: .semibold)
            .applying(NSImage.SymbolConfiguration(paletteColors: [color]))
        guard let symbol = NSImage(systemSymbolName: name, accessibilityDescription: nil)?
            .withSymbolConfiguration(config) else { fatalError("Missing SF Symbol \(name)") }
        let size = symbol.size
        symbol.draw(in: NSRect(x: centre.x - size.width / 2, y: centre.y - size.height / 2,
                               width: size.width, height: size.height))
    }
    drawSymbol("pencil", pointSize: 400, color: .white, centre: NSPoint(x: 470, y: 450))
    drawSymbol("sparkles", pointSize: 190, color: NSColor(srgbRed: 1, green: 0.88, blue: 0.5, alpha: 1),
               centre: NSPoint(x: 690, y: 700))
    return true
}

let output = URL(fileURLWithPath: CommandLine.arguments[1])
let tiff = image.tiffRepresentation!
let png = NSBitmapImageRep(data: tiff)!.representation(using: .png, properties: [:])!
try png.write(to: output)
