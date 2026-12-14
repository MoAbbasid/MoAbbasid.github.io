"""Rebuild the dot cloud shown when the sidebar photo is hovered.

Recipe (chosen in Dec 2026, see SITE-NOTES.md and docs/superpowers/specs/2026-12-14-avatar-point-cloud-design.md):
  images/abbas.jpg -> macOS Vision subject mask + face landmarks (tools/face.swift)
  -> approximate depth: rounded body from the mask, a shallow head dome, small nose / eye / lip bumps
  -> sample a 3px grid inside the subject, keep every other point ("sparse").

Run from the repo root on macOS 14+ with Pillow installed:
  python3 tools/make_pointcloud.py
Writes: assets/portrait-cloud.bin, 4 bytes a point (x, y, depth, brightness), each 0-255.
"""
import json, math, os, random, subprocess, sys, tempfile
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTO = os.path.join(ROOT, "images", "abbas.jpg")
OUT = os.path.join(ROOT, "assets", "portrait-cloud.bin")
SIZE, STEP = 320, 3


def decode(buf):
    """Bytes -> [(x, y, depth, brightness)], x and y in [-1, 1] over the photo square, the rest in [0, 1]."""
    return [(buf[i] / 255 * 2 - 1, buf[i + 1] / 255 * 2 - 1, buf[i + 2] / 255, buf[i + 3] / 255)
            for i in range(0, len(buf) - 3, 4)]


def vision(photo):
    tmp = tempfile.mkdtemp(prefix="cloud-")
    mask, face = os.path.join(tmp, "mask.png"), os.path.join(tmp, "face.json")
    subprocess.check_call(["swift", os.path.join(ROOT, "tools", "face.swift"), photo, mask, face],
                          stderr=subprocess.DEVNULL)
    return Image.open(mask).convert("L").resize((SIZE, SIZE)), json.load(open(face))


def depth_map(mask, f):
    W = H = SIZE
    mk = mask.load()
    # distance to the outline, by repeated erosion (Pillow only, no numpy)
    cur, erod = mask.point(lambda v: 255 if v > 127 else 0), []
    for _ in range(40):
        erod.append(cur.load()); cur = cur.filter(ImageFilter.MinFilter(3))
    bx, by, bw, bh = f["box"]                       # Vision: normalised, origin bottom left
    cx, cy = (bx + bw / 2) * W, (1 - (by + bh / 2)) * H
    rx, ry, hcy = bw * W * 0.62, bh * H * 0.95, cy - bh * H * 0.12

    def centre(k):
        p = f[k]
        return sum(a for a, b in p) / len(p) * W, (1 - sum(b for a, b in p) / len(p)) * H

    bumps = []                                      # (x, y, spread, height): kept shallow so the face doesn't jut out
    nx, ny = centre("noseCrest"); bumps.append((nx, ny + 4, bw * W * 0.07, 0.04))
    nx, ny = centre("nose"); bumps.append((nx, ny, bw * W * 0.09, 0.05))
    for k in ("leftEye", "rightEye"):
        ex, ey = centre(k); bumps.append((ex, ey, bw * W * 0.07, -0.03))
    lx, ly = centre("outerLips"); bumps.append((lx, ly, bw * W * 0.12, 0.04))

    z_img = Image.new("L", (W, H)); zp = z_img.load()
    for y in range(H):
        for x in range(W):
            if mk[x, y] < 128:
                continue
            d = 0
            for e in erod:
                if e[x, y] > 127: d += 1
                else: break
            z = math.sqrt(d / 40) * 0.35
            e = 1 - ((x - cx) / rx) ** 2 - ((y - hcy) / ry) ** 2
            if e > 0:
                z = max(z, 0.30 + 0.22 * math.sqrt(e))
            for (x0, y0, s, a) in bumps:
                z += a * math.exp(-((x - x0) ** 2 + (y - y0) ** 2) / (2 * s * s))
            zp[x, y] = max(0, min(255, int(z * 255)))
    return z_img.filter(ImageFilter.GaussianBlur(1.5))


def build(photo=PHOTO):
    mask, face = vision(photo)
    if "box" not in face:
        sys.exit("no face found in " + photo)
    px = Image.open(photo).convert("RGB").resize((SIZE, SIZE)).load()
    mk, zb = mask.load(), depth_map(mask, face).load()
    random.seed(1)
    out = bytearray()
    grid = [(x, y) for y in range(0, SIZE, STEP) for x in range(0, SIZE, STEP) if mk[x, y] >= 128]
    for x, y in grid:
        jx, jy = random.uniform(-1, 1), random.uniform(-1, 1)   # break up the grid so it reads as scan dots
        out += bytes((
            max(0, min(255, round((x + jx) / SIZE * 255))),
            max(0, min(255, round((y + jy) / SIZE * 255))),
            zb[x, y],
            round(sum(px[x, y]) / 765 * 255),
        ))
    sparse = bytearray()
    for i in range(0, len(out), 8):                  # keep every other point
        sparse += out[i:i + 4]
    return bytes(sparse)


if __name__ == "__main__":
    data = build()
    open(OUT, "wb").write(data)
    print(f"wrote {OUT}: {len(data) // 4} points, {len(data)} bytes")
