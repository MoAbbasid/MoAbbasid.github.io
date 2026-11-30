"""Rebuild the home-page project thumbnails (before) and their hover images (after).

Every image is a frame from that project's demo video in assets/, cropped to 5:3 and saved at 320x192.
Frame times and crop boxes were picked by hand to avoid mouse pointers and hover tooltips in the recordings.
Run from the repo root (needs ffmpeg and Pillow):
  python3 tools/make_thumbs.py

To add a project: pick a "before" and an "after" frame, add a line to PAIRS, then add the row in index.md.
"""
import os, subprocess, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = tempfile.mkdtemp(prefix="thumbs-")

# Measure from One Photo: photo panel and depth panel of the same scene, mapped onto each other.
_px0, _pw, _dx0, _dw = 432, 1365, 348, 1533
_wx0, _wx1 = 1028, 1713
_dl, _dr = round(_dx0 + (_wx0 - _px0) * _dw / _pw), round(_dx0 + (_wx1 - _px0) * _dw / _pw)

# output name: (video, seconds, crop box (left, top, right, bottom) in the video frame)
PAIRS = {
    "measure-one-photo":             ("measure-one-photo-demo.mp4", 27, (_wx0, 93, _wx1, 504)),     # masks + measurements
    "measure-one-photo-after":       ("measure-one-photo-demo.mp4", 27, (_dl, 606, _dr, 1069)),     # its depth map
    "visual-doc-qa":                 ("visual-doc-qa-demo-v2.mp4", 10, (75, 0, 520, 267)),          # the question + Ask
    "visual-doc-qa-after":           ("visual-doc-qa-demo-v2.mp4", 16, (300, 30, 900, 390)),        # cited page, answer highlighted
    "roadwork-cone-mapping":         ("roadwork-cone-mapping-demo.mp4", 3.5, (60, 110, 460, 350)),  # cones with boxes and a gap
    "roadwork-cone-mapping-after":   ("roadwork-cone-mapping-demo.mp4", 21, (110, 110, 560, 380)),  # GPS map of cone counts
    "malaysia-seat-analytics":       ("malaysia-seat-analytics-demo.mp4", 15, (242, 188, 670, 445)),# raw constituency table
    "malaysia-seat-analytics-after": ("malaysia-seat-analytics-demo.mp4", 46, (285, 205, 735, 475)),# correlation heatmap
}


def frame(video, t):
    out = os.path.join(TMP, f"{video}-{t}.png")
    if not os.path.exists(out):
        subprocess.check_call(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(t),
                               "-i", os.path.join(ROOT, "assets", video), "-frames:v", "1", out])
    return out


def to_5x3(im):
    w, h = im.size
    tw = round(h * 5 / 3)
    if tw <= w:
        left = (w - tw) // 2; return im.crop((left, 0, left + tw, h))
    th = round(w * 3 / 5); top = (h - th) // 2
    return im.crop((0, top, w, top + th))


for name, (video, t, box) in PAIRS.items():
    im = to_5x3(Image.open(frame(video, t)).convert("RGB").crop(box)).resize((320, 192), Image.LANCZOS)
    im.save(os.path.join(ROOT, "assets", "thumbs", name + ".jpg"), quality=84, optimize=True, progressive=True)
    print("wrote assets/thumbs/%s.jpg" % name)
