"""Rebuild the profile photo, favicons and link-preview card.

Recipe (chosen in the Nov 2026 redesign, see SITE-NOTES.md):
  original photo -> cut out with macOS Vision -> teal-grey studio backdrop
  -> slight contrast/colour punch -> soft drop shadow -> faint warm glow behind the head.

Run from the repo root on macOS 14+ (Vision foreground masks) with Pillow installed:
  python3 tools/make_photo.py
Writes: images/abbas.jpg, images/fav.ico, images/favicon.png, images/apple-touch-icon.png, images/og-card.jpg
The link-preview card needs Microsoft Edge or Chrome for a headless screenshot.
"""
import math, os, subprocess, tempfile
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = tempfile.mkdtemp(prefix="photo-")
ORIGINAL_COMMIT = "0667357"  # last commit that still has the untouched original photo

# Backdrop: radial gradient, lighter behind the head. Option "7 Teal-grey".
BG_CENTRE, BG_EDGE = (160, 180, 182), (88, 112, 116)
GLOW = (222, 176, 152)  # warm glow behind the head, strength 0.6
SHADOW = (28, 42, 46)   # drop shadow colour, offset (12, 10), blur 20, 40% opacity
BROWSERS = ["/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]


def original_photo():
    path = os.path.join(TMP, "original.jpeg")
    with open(path, "wb") as f:
        f.write(subprocess.check_output(["git", "-C", ROOT, "show", f"{ORIGINAL_COMMIT}:images/Abbas.jpeg"]))
    return path


def subject_mask(photo_path):
    out = os.path.join(TMP, "mask.png")
    subprocess.check_call(["swift", os.path.join(ROOT, "tools", "mask.swift"), photo_path, out])
    return out


def backdrop(w, h):
    bg = Image.new("RGB", (w, h)); px = bg.load()
    maxd = math.hypot(w * 0.6, h * 0.75)
    for y in range(h):
        for x in range(w):
            t = min(1, math.hypot(x - w * 0.5, y - h * 0.3) / maxd); t = t * t * (3 - 2 * t)
            c = [BG_CENTRE[i] + (BG_EDGE[i] - BG_CENTRE[i]) * t for i in range(3)]
            g = max(0, 1 - math.hypot(x - w * 0.5, y - h * 0.26) / (w * 0.36)); g = g * g * 0.6
            px[x, y] = tuple(int(c[i] + (GLOW[i] - c[i]) * g) for i in range(3))
    return bg


def main():
    photo_path = original_photo()
    src = Image.open(photo_path).convert("RGB"); w, h = src.size
    mask = Image.open(subject_mask(photo_path)).convert("L").resize((w, h))
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))  # trims curtain fringe

    subject = ImageEnhance.Color(ImageEnhance.Contrast(src).enhance(1.08)).enhance(1.08)
    subject = subject.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    bg = backdrop(w, h)
    shadow = Image.new("L", (w, h), 0); shadow.paste(mask, (12, 10))
    shadow = shadow.filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * 0.4))
    bg = Image.composite(Image.new("RGB", (w, h), SHADOW), bg, shadow)
    full = Image.composite(subject, bg, mask)

    img = os.path.join(ROOT, "images")
    full.resize((320, 320), Image.LANCZOS).save(os.path.join(img, "abbas.jpg"), quality=88, optimize=True, progressive=True)

    face = full.crop((118, 10, 488, 380))  # tight face crop for small icons
    def circle(n):
        big = face.resize((n * 4, n * 4), Image.LANCZOS)
        m = Image.new("L", big.size, 0); ImageDraw.Draw(m).ellipse([0, 0, n * 4 - 1, n * 4 - 1], fill=255)
        big = big.convert("RGBA"); big.putalpha(m)
        return big.resize((n, n), Image.LANCZOS)
    circle(64).save(os.path.join(img, "fav.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
    circle(96).save(os.path.join(img, "favicon.png"))
    face.resize((180, 180), Image.LANCZOS).save(os.path.join(img, "apple-touch-icon.png"))

    # Link-preview card: render tools/og-card.html next to a copy of the photo
    full.resize((600, 600), Image.LANCZOS).save(os.path.join(TMP, "abbas.jpg"), quality=90)
    html = os.path.join(TMP, "og.html")
    with open(os.path.join(ROOT, "tools", "og-card.html")) as f, open(html, "w") as g:
        g.write(f.read())
    browser = next((b for b in BROWSERS if os.path.exists(b)), None)
    if not browser:
        print("No Edge/Chrome found: images/og-card.jpg left unchanged."); return
    png = os.path.join(TMP, "og.png")
    subprocess.run([browser, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    "--window-size=1200,630", "--virtual-time-budget=5000", f"--screenshot={png}", "file://" + html],
                   check=True, capture_output=True)
    Image.open(png).convert("RGB").save(os.path.join(img, "og-card.jpg"), quality=88)
    print("Done. Temporary files in", TMP)


if __name__ == "__main__":
    main()
