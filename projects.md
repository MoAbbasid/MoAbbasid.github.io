---
layout: page
permalink: /projects/index.html
title: Projects
description: "Computer vision projects: tree crown mapping from aerial images, distances from one photo, document QA and cone mapping."
lede: Each project has a short demo video. Tap or click it to play or pause, or use the corner button for full screen.
---

{% include click-gif-assets.html %}

<nav class="jump" aria-label="Projects on this page">
  <a href="#tree-crown-atlas">Tree Crowns</a>
  <a href="#measure-from-one-photo">One Photo</a>
  <a href="#visual-document-qa">Document QA</a>
  <a href="#roadwork-cone-mapping">Cone Mapping</a>
  <a href="#malaysia-seat-analytics">Seat Analytics</a>
</nav>

<section class="project" id="tree-crown-atlas" markdown="1">

## TreeCrownAtlas {#tree-crown-atlas-title}

TreeCrownAtlas finds each tree in public aerial images and outlines its crown. Laser scans from the air (LiDAR) add the height. The interactive map covers 219,363 trees in two US forests, Harvard Forest in Massachusetts and Wind River in Washington. Click any tree to see its height and size.

{% include click-gif.html video="/assets/tree-crown-atlas-demo.mp4" poster="/assets/tree-crown-atlas-poster.jpg" pw="1344" alt="Aerial view of a forest. Tree crown outlines appear, coloured by height. Single trees show their height and crown size." w="960" h="540" eager="true" duration="0:56" %}

{% include project-meta.html skills="Aerial object detection, Segmentation, LiDAR, Web mapping" data="NEON aerial images and LiDAR, NeonTreeEvaluation, NEON hand-drawn crowns (all CC BY 4.0)" more="/tree-crown-atlas/" more_label="Open the TreeCrownAtlas map" %}

### Results

On test plots kept aside until the end and scored once:

* Finding trees: F1 score 0.768 on 154 plots at 21 sites. DeepForest, the standard open-source tree detector, gets 0.728.
* Outlining crowns: F1 score 0.752 against 2,023 hand-drawn crowns on 38 plots (IoU 0.6). DeepForest gets 0.629.
* All settings were chosen on separate development plots before the final run.

</section>

<section class="project" id="measure-from-one-photo" markdown="1">

## Measure from One Photo {#measure-from-one-photo-title}

Give it one ordinary photo and it tells you how far away each car, person and cyclist is. Click any two points to get the real distance between them, or turn the scene around in 3D. You don't need to know anything about the camera, because the model estimates the focal length from the photo.

{% include click-gif.html video="/assets/measure-one-photo-demo.mp4" poster="/assets/measure-one-photo-poster.jpg" pw="1344" alt="One street photo turned into distance labels on cars and people, a click-to-measure line, and a rotatable 3D point cloud" w="960" h="570" duration="1:28" %}

{% include project-meta.html skills="Monocular depth estimation, Instance segmentation, 3D point clouds" data="KITTI 3D object benchmark, with Velodyne LiDAR as ground truth" %}

### Results

On 3,669 street photos from the KITTI benchmark, kept aside and scored once against LiDAR:

* The distance to an object is off by 6.4% on average (median 4.5%, mean error 1.8 m), and 81.5% of objects are within 10%.
* The distance between two objects has a median error of 8.0%.
* It finds 84.5% of the 19,067 labelled vehicles, pedestrians and cyclists, and 89% of cars.
* The depth model was not trained on KITTI. All settings were chosen on 100 separate development frames before the final run.

</section>

<section class="project" id="visual-document-qa" markdown="1">

## Visual Document QA {#visual-document-qa-title}

Ask a question about a set of PDF reports, or upload your own. You get the answer, the page it came from and the value marked on that page. It searches images of the pages, so it can find answers in tables and charts as well as text.

It runs as a web app and a REST API on one cloud GPU, and the median answer takes 4.2 s. Every new version must pass a 30-question test before it goes live.

{% include click-gif.html video="/assets/visual-doc-qa-demo-v5.mp4" poster="/assets/visual-doc-qa-poster-v5.jpg" pw="1280" alt="Asking questions about WHO and World Bank reports and an uploaded PDF, each answer shown with its cited page and the value marked, then the API docs and the release gate" w="960" h="540" duration="1:37" %}

{% include project-meta.html skills="Document retrieval, Vision-language models, RAG, Model serving, CI/CD" data="WHO Malaysia COVID-19 situation reports, World Bank and DOSM reports, ViDoRe V3" code="MoAbbasid/visual-doc-qa" demo="Visual Document QA demo access" %}

### Results

On test questions kept aside and scored once:

* On the ViDoRe V3 benchmark, 58% of answers are correct on HR reports (223 questions) and 62.5% on financial reports (Finance-EN, 216 questions). The benchmark's paper reports 61 to 66% and 59.5 to 67.3% for Qwen3-VL-235B, GPT-5.2 and Gemini 3 Pro.
* On 50 questions about 31 WHO situation reports (155 pages), 76% of answers match the exact number.
* Finding the right pages: EVIE scores 68.0 on HR and 72.1 on Finance-EN (nDCG@10, where 100 means the best pages always come first).

</section>

<section class="project" id="roadwork-cone-mapping" markdown="1">

## RoadWork Cone Mapping {#roadwork-cone-mapping-title}

Finds traffic cones in dashcam frames from the CMU ROADWork dataset and estimates the gaps between neighbouring cones. It then maps the cone counts along a GPS route in Los Angeles.

{% include click-gif.html video="/assets/roadwork-cone-mapping-demo.mp4" poster="/assets/roadwork-cone-mapping-poster.jpg" pw="880" alt="Walkthrough of RoadWork Cone Mapping: detected cones with relative gaps, then a Los Angeles route map" w="720" h="422" duration="0:25" %}

{% include project-meta.html skills="Object detection, Model fine-tuning, GPS mapping" data="CMU ROADWork (ODC-Attribution)" more="/projects/roadwork-cone-mapping/" more_label="Interactive route maps" %}

### Results

* The fine-tuned YOLO26s detector reaches mAP50 0.747 on 5,396 validation cones (precision 0.804, recall 0.717).
* Gaps are estimates: they assume every cone is 28 inches (71 cm) tall.
* The map shows 63 cones detected in 30 frames from one Los Angeles video.

</section>

<section class="project" id="malaysia-seat-analytics" markdown="1">

## Malaysia Seat Analytics {#malaysia-seat-analytics-title}

A dashboard that puts income, poverty and population data next to the results of Malaysia's last two general elections (GE-14 and GE-15), for all 222 parliamentary seats.

{% include click-gif.html video="/assets/malaysia-seat-analytics-demo.mp4" poster="/assets/malaysia-seat-analytics-poster.jpg" pw="880" alt="Walkthrough of the Malaysia Seat Analytics dashboard" w="880" h="519" duration="0:50" %}

{% include project-meta.html skills="Data analysis, Data joining, Interactive dashboards" data="DOSM and ElectionData.MY open data" %}

### What the data shows

* 117 of the 222 seats (52.7%) were won by a different coalition in GE-15 than in GE-14.
* Median household income ranges from RM 2,851 a month in Kota Marudu, Sabah, to RM 15,867 in Segambut, Kuala Lumpur. The middle seat is at RM 5,350.
* Seats with higher incomes tend to have less poverty (r = −0.64).

</section>

<script>
(function () {
  var nav = document.querySelector('.jump');
  if (!nav || !('IntersectionObserver' in window)) return;
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
  var ids = links.map(function (a) { return a.getAttribute('href').slice(1); });
  var visible = {}, current = null, tracked = {};
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // each demo gets a tracker box (#1, #2 ... in page order) that locks on while its project is current
  ids.forEach(function (id, i) {
    var wrap = document.querySelector('#' + id + ' .click-gif-wrap');
    if (!wrap) return;
    var box = document.createElement('span'), label = document.createElement('span');
    box.className = 'track'; box.setAttribute('aria-hidden', 'true');
    label.className = 'track__label'; label.textContent = '#' + (i + 1) + ' ' + id;
    box.appendChild(label); wrap.appendChild(box); tracked[id] = wrap;
  });
  function update() {
    var next = null;
    for (var i = 0; i < ids.length; i++) { if (visible[ids[i]]) { next = ids[i]; break; } }
    if (!next || next === current) return;   // only touch the DOM when the project changes
    if (tracked[current]) tracked[current].classList.remove('is-tracked');
    if (tracked[next]) tracked[next].classList.add('is-tracked');
    current = next;
    links.forEach(function (a, i) {
      if (ids[i] === current) {
        a.setAttribute('aria-current', 'location');
        // scroll only the link row sideways (phones), never the page
        if (nav.scrollWidth > nav.clientWidth) {
          nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
    update();
  }, { rootMargin: '-35% 0px -55% 0px' });
  ids.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();
</script>
