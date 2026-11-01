#!/usr/bin/env swift

import AppKit
import CoreText
import Foundation

struct GlyphRequest: Decodable {
  let symbol: String
  let output: String
}

guard CommandLine.arguments.count == 2 else {
  fatalError("Usage: render-glyphs.swift manifest.json")
}

let manifestURL = URL(fileURLWithPath: CommandLine.arguments[1])
let requests = try JSONDecoder().decode(
  [GlyphRequest].self,
  from: Data(contentsOf: manifestURL)
)
let canvasSize = NSSize(width: 128, height: 128)
let baseFont = CTFontCreateWithName(".AppleSystemUIFont" as CFString, 68, nil)
let foreground = NSColor(
  calibratedRed: 57 / 255,
  green: 120 / 255,
  blue: 238 / 255,
  alpha: 1
)

for request in requests {
  let text = request.symbol as NSString
  let range = CFRange(location: 0, length: text.length)
  let supportingFont = CTFontCreateForString(baseFont, request.symbol as CFString, range)
  let font = supportingFont as NSFont
  let attributes: [NSAttributedString.Key: Any] = [
    .font: font,
    .foregroundColor: foreground,
  ]
  let bounds = text.boundingRect(
    with: NSSize(width: 256, height: 256),
    options: [.usesLineFragmentOrigin, .usesFontLeading],
    attributes: attributes
  )
  let origin = NSPoint(
    x: (canvasSize.width - bounds.width) / 2 - bounds.origin.x,
    y: (canvasSize.height - bounds.height) / 2 - bounds.origin.y
  )

  let image = NSImage(size: canvasSize)
  image.lockFocus()
  NSColor.clear.setFill()
  NSRect(origin: .zero, size: canvasSize).fill()
  text.draw(at: origin, withAttributes: attributes)
  image.unlockFocus()

  guard
    let tiff = image.tiffRepresentation,
    let bitmap = NSBitmapImageRep(data: tiff),
    let png = bitmap.representation(using: .png, properties: [:])
  else {
    fatalError("Unable to encode glyph: \(request.symbol)")
  }
  try png.write(to: URL(fileURLWithPath: request.output), options: .atomic)
}

print("Rendered \(requests.count) glyphs with Core Text font fallback")
