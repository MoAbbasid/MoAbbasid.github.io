"""Rebuild the dot cloud shown when the sidebar photo is hovered.

Recipe (chosen in Dec 2026, see SITE-NOTES.md and docs/superpowers/specs/2026-12-14-avatar-point-cloud-design.md):
  images/abbas.jpg -> macOS Vision subject mask + face landmarks (tools/face.swift)
  -> approximate depth: rounded body from the mask, a shallow head dome, small nose / eye / lip / chin bumps,
     and the beard (traced from the photo's dark pixels around the jaw) raised as its own layer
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
# face shape, tuned by eye with the owner (Dec 2026): dome height, nose bump scale, chin bump height, beard lift
DOME, NOSE, CHIN, BEARD = 0.22, 0.75, 0.0, 0.07
BEARD_EDGE = 0.8 # blur of the beard's outline in pixels: smaller gives the chin a sharper corner from the side
FILL = 0.16   # how far the beard's side walls run back where nothing lies behind them
BACK = 0.04   # the whole head (with the beard) sits back toward the neck by this much
TILT = 0.15   # the whole head turns forward about the jaw by this much at the top, so the face stands upright
RISE = 0.06   # how far the underside of the chin climbs (in face heights) on its way back to the throat
THROAT = 0.30 # the neck under the beard stands straight, this far behind the chin
SIDES = 0.10  # how far the sides of the head run back from the outline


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


def beard_mask(photo, mask, f):
    """Dark pixels from just below the nose to a little under Vision's jaw line (which follows the skin,
    so the beard hangs below it): moustache, chin, sideburns. Soft-edged, 0-255."""
    W = H = SIZE
    px, mk = photo.load(), mask.load()
    bx, by, bw, bh = f["box"]
    ny = (1 - sum(b for a, b in f["nose"]) / len(f["nose"])) * H
    jy = max((1 - b) * H for a, b in f["contour"])
    ly = (1 - sum(b for a, b in f["outerLips"]) / len(f["outerLips"])) * H
    out = Image.new("L", (W, H)); op = out.load()
    for y in range(int(ny + 2), min(H, int(jy + 0.18 * bh * H))):
        for x in range(max(0, int((bx - 0.05 * bw) * W)), min(W, int((bx + 1.05 * bw) * W))):
            if mk[x, y] > 127 and sum(px[x, y]) / 3 < 95:
                # the moustache stays low so it never comes level with the nose tip; full height from the lips down
                op[x, y] = 255 if y >= ly else int(255 * max(0.3, 1 - (ly - y) / (ly - ny)))
    out = out.filter(ImageFilter.MedianFilter(5))
    # even it out across the nose line: lighting makes one side of the beard darker, which would tip the face
    nx = int(round(sum(a for a, b in f["nose"]) / len(f["nose"]) * W))
    flip = out.transform((W, H), Image.AFFINE, (-1, 0, 2 * nx, 0, 1, 0))
    return Image.blend(out, flip, 0.5).filter(ImageFilter.GaussianBlur(BEARD_EDGE))


def depth_map(mask, f, beard=None):
    W = H = SIZE
    mk = mask.load()
    bd = beard.load() if beard else None
    # distance to the outline, by repeated erosion (Pillow only, no numpy)
    cur, erod = mask.point(lambda v: 255 if v > 127 else 0), []
    for _ in range(40):
        erod.append(cur.load()); cur = cur.filter(ImageFilter.MinFilter(3))
    bx, by, bw, bh = f["box"]                       # Vision: normalised, origin bottom left
    cx, cy = (bx + bw / 2) * W, (1 - (by + bh / 2)) * H
    rx, ry, hcy = bw * W * 0.62, bh * H * 0.95, cy - bh * H * 0.12   # dome centre a little above mid-face; the beard layer carries the chin

    def centre(k):
        p = f[k]
        return sum(a for a, b in p) / len(p) * W, (1 - sum(b for a, b in p) / len(p)) * H

    bumps = []                                      # (x, y, spread, height): kept shallow so the face doesn't jut out
    nx, ny = centre("noseCrest"); bumps.append((nx, ny + 4, bw * W * 0.07, 0.04 * NOSE))
    nx, ny = centre("nose"); bumps.append((nx, ny, bw * W * 0.09, 0.05 * NOSE))
    for k in ("leftEye", "rightEye"):
        ex, ey = centre(k); bumps.append((ex, ey, bw * W * 0.07, -0.03))
    lx, ly = centre("outerLips"); bumps.append((lx, ly, bw * W * 0.12, 0.04))
    jaw = max((1 - b) * H for a, b in f["contour"]) if f.get("contour") else cy + bh * H / 2
    el = max(0.0, 1 - ((lx - cx) / rx) ** 2 - ((ly - hcy) / ry) ** 2)
    chin_front = 0.30 + DOME * math.sqrt(el) + BEARD   # beard front just below the lips
    # where the beard ends in each column, for the straight throat below it
    beard_end = {}
    if bd:
        for x in range(W):
            ys = [y for y in range(H) if bd[x, y] > 76]
            if ys: beard_end[x] = ys[-1]
    top = next((y for y in range(H) if any(mk[x, y] > 127 for x in range(W))), 0)   # top of the head
    if f.get("contour"):
        # chin: Vision's jaw line follows the skin, so the beard hangs below it; centre the bump on the
        # lowest jaw point and spread it wide enough to lift the beard too
        jx, jy = max(((a * W, (1 - b) * H) for a, b in f["contour"]), key=lambda p: p[1])
        bumps.append((jx, jy, bw * W * 0.15, CHIN))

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
                z = max(z, 0.30 + DOME * math.sqrt(e))
            for (x0, y0, s, a) in bumps:
                z += a * math.exp(-((x - x0) ** 2 + (y - y0) ** 2) / (2 * s * s))
            if bd:
                wv = bd[x, y] / 255
                zb_ = z + BEARD
                # below the lips the beard comes straight down to a flat front, so from the side the chin
                # meets the underside at a corner instead of curving away
                cw = max(0.0, min(1.0, (y - ly) / (0.08 * bh * H))) * max(0.0, min(1.0, (0.4 * bw * W - abs(x - lx)) / (0.12 * bw * W)))
                zb_ = max(zb_, zb_ * (1 - cw) + chin_front * cw)
                z = z * (1 - wv) + zb_ * wv
            if BACK:                                # whole head back, fading out over the top of the neck
                side = max(0.0, min(1.0, (1.25 * rx - abs(x - cx)) / (0.25 * rx)))
                z -= BACK * side * max(0.0, min(1.0, (jaw + 0.3 * bh * H - y) / (0.2 * bh * H)))
            if THROAT is not None and x in beard_end and y > beard_end[x] and abs(x - lx) < 0.45 * bw * W:
                # neck under the beard: a straight, upright throat set back from the chin (no second chin),
                # easing into the collar further down
                w = max(0.0, min(1.0, (beard_end[x] + 0.35 * bh * H - y) / (0.12 * bh * H)))
                w *= max(0.0, min(1.0, (0.45 * bw * W - abs(x - lx)) / (0.1 * bw * W)))
                z = z * (1 - w) + (chin_front - THROAT) * w
            if TILT and y < jaw:                    # tilt, not a bump: rises evenly from the jaw to the top of the head
                side = max(0.0, min(1.0, (1.25 * rx - abs(x - cx)) / (0.25 * rx)))
                z += TILT * side * (jaw - y) / (jaw - top)
            zp[x, y] = max(0, min(255, int(z * 255)))
    # the face is made symmetric across the nose line, fading out at the edges of the head and below the
    # beard, so an uneven outline (shoulders, neck) or lighting cannot tip it to one side
    mx = centre("nose")[0]
    flat = z_img.copy(); fp = flat.load()
    ylim = (max(1 - b for a, b in f["contour"]) * H if f.get("contour") else cy + bh * H / 2) + 0.25 * bh * H
    for y in range(H):
        for x in range(W):
            x2 = int(round(2 * mx - x))
            if not (0 <= x2 < W) or mk[x, y] < 128 or mk[x2, y] < 128:
                continue
            w = max(0.0, min(1.0, (0.8 * bw * W - abs(x - mx)) / (0.2 * bw * W))) * max(0.0, min(1.0, (ylim - y) / (0.1 * bh * H)))
            if w > 0:
                fp[x, y] = int(round(zp[x, y] * (1 - w / 2) + zp[x2, y] * w / 2))
    return flat.filter(ImageFilter.GaussianBlur(1.5))


def build(photo=PHOTO):
    mask, face = vision(photo)
    if "box" not in face:
        sys.exit("no face found in " + photo)
    img = Image.open(photo).convert("RGB").resize((SIZE, SIZE))
    beard = beard_mask(img, mask, face) if face.get("contour") and face.get("nose") else None
    px, mk, zb = img.load(), mask.load(), depth_map(mask, face, beard).load()
    random.seed(1)
    out = bytearray()
    grid = [(x, y) for y in range(0, SIZE, STEP) for x in range(0, SIZE, STEP) if mk[x, y] >= 128]
    def dot(x, y, z, lift=0.0):
        jx, jy = random.uniform(-1, 1), random.uniform(-1, 1)   # break up the grid so it reads as scan dots
        return bytes((
            max(0, min(255, round((x + jx) / SIZE * 255))),
            max(0, min(255, round((y - lift + jy) / SIZE * 255))),
            max(0, min(255, int(z))),
            round(sum(px[x, y]) / 765 * 255),
        ))
    bd = beard.load() if beard else None
    inside = lambda x, y: 0 <= x < SIZE and 0 <= y < SIZE and mk[x, y] >= 128
    bx, by, bw, bh = face["box"]
    mx = sum(a for a, b in face["nose"]) / len(face["nose"]) * SIZE if face.get("nose") else (bx + bw / 2) * SIZE
    head_y = (max(1 - b for a, b in face["contour"]) if face.get("contour") else by) * SIZE
    lx = sum(a for a, b in face["outerLips"]) / len(face["outerLips"]) * SIZE if face.get("outerLips") else mx
    beard_end = {}
    if bd:
        for x in range(SIZE):
            ys = [y for y in range(SIZE) if bd[x, y] > 76]
            if ys: beard_end[x] = ys[-1]
    def throat_lift(x, y):
        # the top of the throat is raised to meet the rising underside of the chin, easing to nothing at the collar
        if x not in beard_end or y <= beard_end[x] or abs(x - lx) >= 0.45 * bw * SIZE:
            return 0.0
        w = max(0.0, min(1.0, (beard_end[x] + 0.35 * bh * SIZE - y) / (0.12 * bh * SIZE)))
        w *= max(0.0, min(1.0, (0.45 * bw * SIZE - abs(x - lx)) / (0.1 * bw * SIZE)))
        return RISE * bh * SIZE * w
    for x, y in grid:
        out += dot(x, y, zb[x, y], throat_lift(x, y))
        # sides of the head: at the left and right outline, above the jaw, a few dots run back so the head
        # has some thickness when turned
        if y < head_y and abs(x - mx) < 0.9 * bw * SIZE and (not inside(x - STEP, y) or not inside(x + STEP, y)):
            for k in range(1, int(SIDES / 0.025) + 1):
                out += dot(x, y, zb[x, y] - k * 0.025 * 255)
        # one surface reads as hollow from the side, so the beard gets walls: where it ends (above the neck,
        # or at the outline) a short column of dots runs back from its surface toward what lies behind
        if bd and bd[x, y] > 76:
            for nx, ny in ((x, y + STEP), (x - STEP, y), (x + STEP, y)):
                if inside(nx, ny) and bd[nx, ny] > 76:
                    continue
                back = zb[nx, ny] if inside(nx, ny) else zb[x, y] - FILL * 255
                n = int((zb[x, y] - back) / (0.016 * 255))
                # under the chin the wall rises as it goes back, like the underside of a jaw, and meets the
                # throat higher up instead of hanging down
                rise = RISE * bh * SIZE if ny > y else 0.0
                for k in range(1, n + 1):
                    out += dot(x, y, zb[x, y] - k * 0.016 * 255, rise * k / n)
    sparse = bytearray()
    for i in range(0, len(out), 8):                  # keep every other point
        sparse += out[i:i + 4]
    return bytes(sparse)


if __name__ == "__main__":
    data = build()
    open(OUT, "wb").write(data)
    print(f"wrote {OUT}: {len(data) // 4} points, {len(data)} bytes")
