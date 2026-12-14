# Three small computer-vision touches

Approved by the owner on 2026-12-14 ("all great additions lets do them"), after a short list of
three ideas. Small change: short design.

**Why.** The site's motif is "one idea, reused quietly": detection boxes, labels, a lens focus, the dot
cloud. These add three more moments in the same language, each tied to a page and costing almost nothing.

**Approaches considered.** More photo effects (the photo already has the box and the cloud; a mask was
dropped before), live webcam demos (heavy, asks for the camera), cursor effects (a page-wide crosshair was
dropped because it hid the normal cursors). The three below were picked instead.

## A. Projects: a tracker locks onto the demo in view
- The existing scroll script on /projects/ already knows which project is current. The demo of that
  project gets a green 2px box just outside the video with a label above its left corner: `#<n> <section id>`
  (for example `#4 roadwork-cone-mapping`), numbered in page order.
- When the current project changes, the old box lets go (fades) and the new one snaps on (slight shrink-in).
  Reduced motion: the box appears and goes without animation.
- Works on phones too. The label needs room above the video, so the demo gets a fixed top margin
  (no layout shift when the box appears). No extra requests; a few lines of CSS and JS.

## B. Drag to spin the dot cloud
- Same hover as now (desktop mouse only, nothing under reduced motion). Holding the mouse button and
  dragging turns the cloud freely left and right (any amount, including round the back) and tilts it up
  and down a little more than the hover tilt. Letting go eases it back to the hover tilt.
- Cursor shows grab / grabbing while the cloud is up. The photo's own image drag is blocked.

## C. 404: sliding-window search
- Once, on load, the dashed `page 0.00` box steps across the 404 content in a few positions like an old
  sliding-window detector, its label showing low scores (`page 0.04`, `page 0.01` ...), then returns to its
  place and shows `page 0.00`. About 2 seconds. Skipped under reduced motion. Still aria-hidden.

## Left to the builder
Exact timings, offsets and step positions; checked by eye on a local test page before pushing.
