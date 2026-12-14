# Avatar Point-Cloud Hover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hovering the sidebar photo turns it into a tilting 3D dot cloud of the owner, as approved in the prototype.

**Architecture:** An offline tool turns `images/abbas.jpg` into a ~11 KB binary of points (Vision mask + face
landmarks → approximate depth). A small deferred script fetches it on first hover and draws round dots on a
canvas laid over `.portrait`, with a hand-written 3D projection.

**Tech Stack:** Python 3 + Pillow, Swift (macOS Vision), vanilla JS + Canvas 2D, Jekyll includes.

**Spec:** `docs/superpowers/specs/2026-12-14-avatar-point-cloud-design.md`
**Prototype to port from:** `/private/tmp/claude-501/s/863177133843/scratchpad/pc/` (`build.py`, `face.swift`, `index.html`)

## Global Constraints

- Look: dots in `--muted` read from `document.documentElement` each frame; relief 1.0 ("High"); no backdrop; ~2,700 dots ("Sparse").
- No photo colours, no green dots. The face keeps the flattened relief from the prototype's `build.py`.
- Tilt limits: yaw ±0.45 rad, pitch ±0.225 rad, idle sway amplitude 0.12 rad, transition ~420 ms.
- Label text while hovered: exactly `depth`; restored to the original markup on leave.
- Runs only when `matchMedia('(hover: hover) and (pointer: fine)')` matches and `(prefers-reduced-motion: reduce)` does not.
- Nothing extra downloads until the first `pointerenter`.
- No new dependencies on the published site. Pillow only for tools (no numpy).

## Review Focus

1. Fetch of the points file fails (offline, 404): the photo must stay visible and the label unchanged, no console error thrown.
2. Pointer leaves before the data has loaded: no cloud appears afterwards and the photo is not left hidden.
3. Theme toggled while hovering: dot colour follows the new `--muted` on the next frame.
4. Touch laptop or phone: no canvas is created, the photo behaves as today.
5. Window resized or zoomed between hovers: the canvas is re-sized on each `pointerenter`, so dots stay aligned with the photo.

---

### Task 1: Point-cloud data generator

**Files:**
- Create: `tools/face.swift` (port of prototype `face.swift`: writes mask PNG + landmarks JSON)
- Create: `tools/make_pointcloud.py` (port of prototype `build.py`)
- Create: `tools/test_pointcloud.py`
- Create: `assets/portrait-cloud.bin` (generated)

**Interfaces:**
- Produces: `assets/portrait-cloud.bin`, a flat `Uint8` array, 4 bytes a point, row-major order:
  `x = round((x_n + 1) / 2 * 255)`, `y = round((y_n + 1) / 2 * 255)` (x_n, y_n in [-1, 1] over the photo square),
  `z = round(depth * 255)` (depth in [0, 1], larger is nearer), `l = round(brightness * 255)`.
- Produces: `decode(buf: bytes) -> list[tuple[float, float, float, float]]` in `make_pointcloud.py` (inverse of the above), used by the test.

- [ ] **Step 1: Write the failing test** `tools/test_pointcloud.py`, runnable as a plain script:

```python
pts = decode(open('assets/portrait-cloud.bin', 'rb').read())
assert len(open('assets/portrait-cloud.bin','rb').read()) % 4 == 0
assert 2400 <= len(pts) <= 3200
assert all(-1 <= x <= 1 and -1 <= y <= 1 and 0 <= z <= 1 and 0 <= l <= 1 for x, y, z, l in pts)
head = [z for x, y, z, l in pts if abs(x) < 0.2 and -0.5 < y < -0.1]   # face area
body = [z for x, y, z, l in pts if y > 0.6]                              # chest
assert head and body and max(head) - max(body) < 0.4                     # face must not jut out
```

- [ ] **Step 2: Run it, expect failure** — `python3 tools/test_pointcloud.py` → `ImportError`/`FileNotFoundError`.
- [ ] **Step 3: Implement** `tools/face.swift` and `tools/make_pointcloud.py`. Same depth recipe as the prototype
  `build.py` (head `0.30 + 0.22*sqrt(e)`, nose 0.04/0.05, eyes −0.03), grid step 3, then keep every other point
  in row-major order for Sparse. Temp files go in `tempfile.mkdtemp()`. Docstring matches `make_photo.py`'s style
  (what it does, how to run from repo root, what it writes).
- [ ] **Step 4: Run** `python3 tools/make_pointcloud.py && python3 tools/test_pointcloud.py` → prints point count, test prints `ok`. File ≤ 14 KB.
- [ ] **Step 5: Commit** the three tools files and `assets/portrait-cloud.bin`.

### Task 2: Hover script, sidebar hook-up, notes

**Files:**
- Create: `assets/js/portrait-cloud.js`
- Modify: `_includes/sidebar.html` (add `<script src="/assets/js/portrait-cloud.js" defer></script>` after `</aside>`)
- Modify: `assets/css/site.css` (portrait rules near line 183)
- Modify: `_config.yml` (add `"docs"` to `exclude`)
- Modify: `SITE-NOTES.md` (motif bullet, `tools/` row, "Regenerating images" line)

**Interfaces:**
- Consumes: `assets/portrait-cloud.bin` (Task 1 format).
- Produces: CSS hooks `.portrait.is-cloud` (photo hidden) and `.portrait__cloud` (the canvas).

- [ ] **Step 1: CSS.** `.portrait__cloud { position:absolute; inset:-3rem; width:calc(100% + 6rem); height:calc(100% + 6rem); pointer-events:none; z-index:1 }`,
  `.bbox { z-index:2 }`, and under `prefers-reduced-motion: no-preference` `.portrait img { transition: opacity .35s ease }`; `.portrait.is-cloud img { opacity:0 }`.
- [ ] **Step 2: Script.** An IIFE in `assets/js/portrait-cloud.js`, ported from the prototype's script with the
  Global Constraints values, minus all prototype controls. Exits at once unless the media checks pass. On first
  `pointerenter` it creates the canvas, `fetch`es the bin, decodes it to a `Float32Array`; the hover state is
  only applied if the pointer is still inside when the data arrives. Fetch failure: stay silent, leave the photo
  as is, and do not retry on later hovers. Canvas is sized on every `pointerenter`. Animation stops (no rAF) once
  fully back to the photo.
- [ ] **Step 3: Exclude and notes.** Add `"docs"` to `_config.yml` exclude. In `SITE-NOTES.md`, add the motif
  bullet (hover turns the photo into a gray depth-dot cloud, label `depth`, desktop only, static under reduced
  motion; tried photo colours and green dots, both dropped as creepy / competing with the box) and the regenerate
  command `python3 tools/make_pointcloud.py`.
- [ ] **Step 4: Build and preview.** Needs Jekyll, which is not installed: ask the owner before running the
  `gem install` line in `SITE-NOTES.md` "Local preview". Then build to `/tmp/site` per those notes, serve, and
  check in the browser pane:
  - home and `/projects/`: hover shows dots, label `depth`; leave restores photo and `researcher 0.97`;
  - light and dark theme (toggle while hovering): dots follow `--muted`;
  - Review Focus 1: block `portrait-cloud.bin` (rename it in `/tmp/site`) → photo stays, no console errors;
  - Review Focus 2: enter and leave quickly on a fresh load → photo visible afterwards;
  - Review Focus 4: mobile viewport preset → no `.portrait__cloud` in the DOM;
  - Review Focus 5: hover, resize the window narrower (still desktop), hover again → dots line up with the photo;
  - no console errors on any page; `docs/` absent from `/tmp/site`.
- [ ] **Step 5: Commit** the five files. Do not push; the owner previews first.
