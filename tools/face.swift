import Vision
import CoreImage
let url = URL(fileURLWithPath: CommandLine.arguments[1])
let ci = CIImage(contentsOf: url)!
let h = VNImageRequestHandler(ciImage: ci)
let m = VNGenerateForegroundInstanceMaskRequest()
let f = VNDetectFaceLandmarksRequest()
try h.perform([m, f])
let obs = m.results!.first!
let buf = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: h)
try CIContext().writePNGRepresentation(of: CIImage(cvPixelBuffer: buf), to: URL(fileURLWithPath: CommandLine.arguments[2]), format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())
var out: [String: Any] = [:]
if let face = f.results?.first {
  let b = face.boundingBox
  out["box"] = [b.minX, b.minY, b.width, b.height]
  func pts(_ r: VNFaceLandmarkRegion2D?) -> [[Double]] { (r?.normalizedPoints ?? []).map { [Double(b.minX + $0.x * b.width), Double(b.minY + $0.y * b.height)] } }
  if let l = face.landmarks {
    out["nose"] = pts(l.nose); out["noseCrest"] = pts(l.noseCrest)
    out["leftEye"] = pts(l.leftEye); out["rightEye"] = pts(l.rightEye)
    out["outerLips"] = pts(l.outerLips); out["contour"] = pts(l.faceContour)
    out["leftBrow"] = pts(l.leftEyebrow); out["rightBrow"] = pts(l.rightEyebrow)
  }
}
let d = try JSONSerialization.data(withJSONObject: out)
try d.write(to: URL(fileURLWithPath: CommandLine.arguments[3]))
print("ok")
