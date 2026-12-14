# Avatar point-cloud hover: design

Agreed 14 Dec 2026 after several rounds on a throwaway prototype.

## Intent
Hovering the sidebar photo turns it into a 3D point cloud of the owner (head and chest) that tilts with the
mouse. It carries the site's computer-vision motif (the `researcher 0.97` detection box) into 3D, matching the
depth and LiDAR projects, and shows the skill rather than claiming it.

## Goals
- Hover: the photo fades out and a cloud of separate round dots takes its place (~0.4s), fitted inside the
  green box. The cloud tilts toward the mouse (about ±25° sideways, ±13° up/down) with a slight idle sway.
  Leaving reverses it back into the photo.
- The label stays `researcher 0.97` throughout (a `depth` label was shipped briefly and removed at the owner's request).
- Look as approved: **green** dots (the box green `#19c26b`, same in both themes), **High** depth,
  **no backdrop**, **Sparse** (about 2,700 dots, chosen by Claude), no scan sweep. Nearer and lighter parts of
  the photo get slightly bigger, stronger dots, which is what keeps the 3D shape readable in one colour.
- Changed 14 Dec from Soft gray to green at the owner's request. Gray (`--muted`) and a gray-to-green depth mix
  were both prototyped and may come back later.

## Non-goals / anti-goals
- No photo colours on the dots (read as creepy).
- Face must not jut out like a mask; the depth stays the flattened relief from the prototype.
- No full spin (single photo has no back of head).
- No effect on phones or touch screens, and none under reduced motion: the photo stays as it is.
- Keep the page fast: nothing extra downloads until the first hover, the script is small and deferred, and
  no animation runs while the photo is idle.

## Approaches considered
1. **Approximate depth from macOS Vision (outline + face landmarks), shipped as approved.** No downloads, the
   look is exactly what was signed off. Face shape is smooth rather than detailed. *Chosen.*
2. **A real monocular depth model (e.g. Depth Anything) run once offline.** More true-to-life shape, but needs a
   few hundred MB of downloads and would change the look that was just approved. Left as a possible later step.
3. **Three.js or WebGL.** Unneeded for ~2,700 dots; a 2D canvas with hand-written projection is tiny and fast.

## Decided how
- `tools/make_pointcloud.py` (Pillow only) + `tools/face.swift` regenerate the data from `images/abbas.jpg`,
  like the other `tools/` scripts.
- Data ships as a small binary file (4 bytes a point: x, y, depth, brightness; about 11 KB) fetched on first
  hover.
- One small script, loaded with `defer`, creates the canvas over `.portrait` and handles hover. Only runs when
  the device has a fine pointer that can hover and reduced motion is off.
- `docs/` is added to the Jekyll exclude list so this note is not published.
- `SITE-NOTES.md` gets the motif bullet and the regenerate step.

## Left to the builder
Exact easing, dot sizes and sway speed (start from the prototype's values), file names under `assets/`.
