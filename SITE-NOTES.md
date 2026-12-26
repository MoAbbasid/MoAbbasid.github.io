# Site notes

How this site is put together, why it looks the way it does, and how to pick the work up again.
Written after the November 2026 redesign. Live at https://moabbasid.github.io (GitHub Pages builds `main`).

## Where things are

| Path | What it is |
|---|---|
| `_config.yml` | Name, role, contact handles, nav links, optional `cv:` and `status:` lines |
| `_layouts/default.html` | Every page: header, left sidebar, main column, footer |
| `_layouts/page.html`, `post.html` | Page title + content; posts add a date and a back link |
| `_includes/head.html` | Title, description, share tags, favicon, fonts, CSS, image focus-in script |
| `_includes/schema.html` | JSON-LD structured data (Person, WebSite, ProfilePage, BlogPosting, the paper, the project list) |
| `_data/projects.yml` | Project names and one-line descriptions used in the structured data on /projects/ |
| `_includes/navigation.html` | Top bar, nav, light/dark toggle |
| `_includes/sidebar.html` | Photo with the detection box, role, contact links, score count-up |
| `_includes/contact-links.html` | Email / GitHub / LinkedIn / Medium (+ CV) links, used by sidebar and phone footer |
| `_includes/project-meta.html` | The Skills / Data / Code / Live demo / More table under each project. Skills name methods, never exact models or libraries (details on request) |
| `_includes/click-gif.html` + `click-gif-assets.html` | Click-to-play demo videos and their script |
| `assets/css/site.css` | The only stylesheet. Colour tokens at the top |
| `index.md` | Home: bio, project rows with thumbnails, publications, interests, writing |
| `projects.md` | All projects, pinned jump links and the scroll tracker script |
| `projects/roadwork-cone-mapping.md` | Detail page with the two embedded route maps (`assets/maps/`) |
| `blogs.md`, `_posts/` | Writing list and posts. `blogs/LlamaIndex.html` redirects an old URL |
| `404.md` | "No page detected here" page |
| `assets/thumbs/` | Home thumbnails: `<project>.jpg` (before) and `<project>-after.jpg` (shown on hover) |
| `images/` | Photo, favicons, link-preview card (`og-card.jpg`) |
| `tools/` | Scripts that regenerate the photo, icons, card, thumbnails and hover dot cloud (not published) |
| `docs/` | Design notes and plans (not published) |
| `robots.txt` | Allows crawling, points to the sitemap |

## Writing style

Plain English, short sentences (about 11 to 14 words on average), one idea each. Say what a project does for the
person using it first, then the numbers. Explain a term the first time or leave it out.

## Design decisions

**Layout.** Desktop is anchored to the left edge, not centred: name in capitals top left, the photo column
hugging the left side, content beside it. This was the owner's preference from the original theme. Below
54rem (about 860px) it becomes one centred column; the photo block shows on the home page only, and a
row of contact links appears in the footer of other pages.

**One name.** The name appears once per screen, in the top bar. The home page heading is "About me".

**Type and colour.** Hanken Grotesk for everything; JetBrains Mono only inside the green labels. White
page in light mode, near-black in dark mode, following the visitor's system setting until they use the
toggle (remembered per device). One accent: detection-box green `#19c26b`; links use darker/lighter
greens chosen for 7:1+ contrast in each theme.

**The computer-vision motif.** One idea, reused quietly:
- the photo sits in a green bounding box labelled `researcher 0.97`; on the home page the box draws in and
  the score counts up from 0.00 once (static under reduced motion);
- project thumbnails carry a green result label (`6.4% vs LiDAR`, `mAP50 0.747` ...);
- hovering a project row swaps its thumbnail from input to output (photo to depth map, question to cited
  page, dashcam frame to GPS map, table to heatmap) and draws a green box around it;
- pictures load slightly blurred and sharpen once, like a lens focusing;
- keyboard focus shows four green corner brackets; text selection is green;
- a thin green crosshair cursor over images only;
- demo videos show `demo 1:28`, then `loading frames…`; once started, a control bar laid over the bottom of the video
  (white on a dark fade) has
  play/pause, time, a seek bar (green = watched, grey = downloaded; shimmers while the first frames
  load; arrow keys jump 5 s), a speed button (1× → 1.5× → 2× → .5×, remembered per device) and a 44px
  full-screen button that switches to native controls (on a phone the inline video is too small to read).
  iPhone Safari has no element full screen, so there the script drops `playsinline` and lets iOS open its
  own player. Hovering a demo with a mouse fetches only its header so playback starts sooner (skipped on
  Data Saver); demos pause when scrolled out of view and resume when back. While playing, the bar shows
  only when the mouse moves (fades 1.8 s after it stops or leaves), when paused, or with keyboard focus.
  Before a demo starts only the full-screen button shows, top right. Dec 2026: the owner chose this overlay
  over a bar under the video, knowing it covers the burned-in captions while visible (a slimmer 30px overlay
  that cleared them was also tried);
- on Projects, the demo of the project in view gets a tracker box with a track ID (`#4 roadwork-cone-mapping`)
  that snaps on and lets go as you scroll (script in `projects.md`; no animation under reduced motion);
- the 404 page is an empty dashed box labelled `page 0.00`; on load it first steps across the page like a
  sliding-window detector with low scores, then settles (skipped under reduced motion).
- hovering the photo (desktop mouse only) turns it into a tilting 3D cloud of about 2,700 green dots; the
  label stays `researcher 0.97` (a `depth` label was tried and dropped). Holding the button and dragging spins it
  further, round the back if you like; letting go eases it back. The depth is approximate, drawn by hand from the Vision outline and face landmarks (no depth model,
  by choice). Tuned with the owner in Dec 2026: nose at 75%, the beard traced from the photo's dark pixels and
  raised as its own layer with solid sides, face mirrored left to right so it doesn't lean, whole head tilted
  slightly forward so the forehead just leads the beard, a corner chin whose underside goes back with a slight
  rise to an upright throat well behind it (not a sloping "double chin"), and a little thickness at the sides
  of the head. The numbers are at the top of `tools/make_pointcloud.py`. Photo-coloured dots looked creepy; gray dots (`--muted`) and a gray-to-green depth mix were
  tried and may come back. The dots (`assets/portrait-cloud.bin`, ~12.7 KB) load on the first hover only, and
  nothing runs under reduced motion or on touch screens (`assets/js/portrait-cloud.js`);
- on desktop the scrollbar is a green bar on a dotted track (Firefox: plain thin green; phones: native).
  A dashed detection-box bar was tried and looked fussy at that size.

**Photo.** Cut out with macOS Vision and placed on a teal-grey backdrop with slight punch, a soft shadow
and a faint warm glow ("option D"). The same image feeds the favicon and the link-preview card so the
person looks the same everywhere.

**Tried and dropped (and why).**
- Segmentation mask on photo hover: reacted but led nowhere, and diluted the box moment.
- Crosshair cursor across the whole page: hides the link and text cursors people rely on.
- Scroll progress bar: pages are short; pinned project links on Projects do the job better.
- Different photos for light and dark themes: the favicon and share card can only use one image.
- Warm backdrops (terracotta etc.): nice alone, but fought the green box.
- The `design-taste-frontend` skill's layout rules (one section per screen, full hero, stock photos):
  written for company sites and would undo the sidebar layout. Its checks were useful (see Performance).

## Adding things

**A project.**
1. Put the demo video (full size, exported with `-movflags +faststart` so it plays while downloading) and a poster frame in `assets/` (poster at most ~1344px wide, JPEG quality ~80).
   Then make the two WebP copies the page serves; the JPEG stays as the fallback and share picture:
   `cwebp -q 80 NAME-poster.jpg -o NAME-poster.webp` and `cwebp -q 78 -resize 800 0 NAME-poster.jpg -o NAME-poster-800.webp`.
   Pass the poster's real width to `click-gif.html` as `pw="1344"`.
2. Add a `<section class="project" id="...">` to `projects.md` following the existing ones: heading with
   `{#id-title}`, one paragraph, the `click-gif.html` include (with `duration="m:ss"`), the
   `project-meta.html` include, then a short results list. Add it to the `.jump` links at the top.
   For a live demo behind a password, pass `demo="<email subject>"`: the "Live demo" row ("Available on request")
   opens an email to you, and you send the link and password to whoever asks. Keep app URLs off the site (Dec 2026): on Modal
   even the login page runs on the GPU container, so every visit, bots included, wakes it (about $0.33 each).
3. Add before/after frames to `tools/make_thumbs.py`, run it, then add the row to `index.md`.
   Posters stay lazy except the first project's (`eager="true"`). Give the new "before"
   thumbnail a short `alt` that says what the picture shows; the hover image keeps `alt=""`.
   The thesis work gets no project entry, photos or results (Dec 2026): mention it only as the thesis, publications and job.
4. Add the project to `_data/projects.yml` (name, one-line description, code link if public).
   Only link a repo that is public (Dec 2026: the RoadWork Cone Mapping link was a 404 because the repo is private).
   Descriptions say what it does and its headline result, never how it is built: method write-ups
   are for blog posts.

**A post.** Add `_posts/YYYY-MM-DD-slug.md` with `title`, `date`, `description`, `layout: post`.

**CV link or status line.** Uncomment `cv:` (PDF in `/file/`) or `status:` under `owner:` in `_config.yml`.

## SEO

Titles: home = name only (Dec 2026: the owner dropped "Computer Vision Researcher"; set `headline:` to add one back); posts = post title; other pages = page + name. Each page should have a
`description:` under 160 characters (home is set in `index.md`). Pages can set `image:` and `image_alt:`
for their own share picture; otherwise `images/og-card.jpg` is used. Structured data lives in
`_includes/schema.html`; check it with Google's Rich Results Test after deploys. The map pages are
`noindex` and kept out of the sitemap.

## Performance

Touch screens don't download the hover thumbnails, and phones get 800px WebP posters.

Checked with the `design-taste-frontend` skill's `perf.mjs`: no layout shift (0.001), home ~170 KB,
Projects ~566 KB, no blocking scripts. Keep thumbnails at 320px and the photo at 320px. The pinned
project links are a single line at every width on purpose: when they wrapped, the font swap made the page
jump.

## Local preview

macOS ships Ruby 2.6, which current Jekyll does not support, so the redesign used pinned versions
installed to the user gem folder (removed afterwards to save space). To set it up again:

```bash
gem install --user-install --no-document ffi:1.15.5 i18n:1.8.11 public_suffix:4.0.7 addressable:2.8.1 rouge:3.30.0 kramdown:2.4.0 kramdown-parser-gfm webrick jekyll:3.10.0
```

Dec 2026: this command stops before Jekyll itself, because its `listen` dependency now pulls an `ffi` that needs Ruby 3.
Use a newer Ruby (see below), or unpack the missing gems by hand (`listen` 3.7.1, `rb-inotify` 0.10.1).

Build without Bundler and without plugins (they are only needed on GitHub Pages), then serve the folder:

```bash
printf 'url: ""\nplugins: []\n' > /tmp/local.yml
JEKYLL_NO_BUNDLER_REQUIRE=true ~/.gem/ruby/2.6.0/bin/jekyll build --config _config.yml,/tmp/local.yml -d /tmp/site
python3 -m http.server 4123 --directory /tmp/site
```

Locally, post URLs without `.html` (like `/llamaindex-agent`) return 404 because the simple server does
not add the extension; GitHub Pages does. A newer Ruby (`brew install ruby`) with `bundle exec jekyll serve`
avoids these workarounds.

## Regenerating images

- `python3 tools/make_photo.py` rebuilds the photo, favicons and share card from the original photo in git
  history (commit `0667357`). Needs macOS 14+, Pillow, and Edge or Chrome for the card.
- `python3 tools/make_thumbs.py` rebuilds every home thumbnail from the demo videos. Needs ffmpeg and Pillow.
- `python3 tools/make_pointcloud.py` rebuilds `assets/portrait-cloud.bin` from `images/abbas.jpg` (run it after
  changing the photo), and `python3 tools/test_pointcloud.py` checks the result. Needs macOS 14+ and Pillow.

## Open ideas

- Add the CV PDF (hook already in place). Use a version without phone numbers and home address.
- Projects page title stays generic on purpose until projects are split into sections.
- Google Scholar or ORCID link next to publications.
- Fill or drop Awards/Hobbies (removed for now; recoverable from git history).
