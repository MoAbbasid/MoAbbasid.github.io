---
layout: page
permalink: /projects/index.html
title: Projects
description: "Computer vision projects with demos: tree crown mapping from aerial images, metric distances from one photo, visual document QA, and dashcam cone mapping."
lede: Each project has a short demo. Tap or click a video to play it, and again to stop. The corner button plays it full screen.
---

{% include click-gif-assets.html %}

<nav class="jump" aria-label="Projects on this page">
  <a href="#tree-crown-atlas">TreeCrownAtlas</a>
  <a href="#measure-from-one-photo">Measure from One Photo</a>
  <a href="#visual-document-qa">Visual Document QA</a>
  <a href="#roadwork-cone-mapping">RoadWork Cone Mapping</a>
  <a href="#malaysia-seat-analytics">Malaysia Seat Analytics</a>
</nav>

<section class="project" id="tree-crown-atlas" markdown="1">

## TreeCrownAtlas {#tree-crown-atlas-title}

TreeCrownAtlas finds each tree in public aerial images and draws the outline of its crown. LiDAR data gives the height and the width of each tree. An interactive map shows 219,363 trees in two US forests: Harvard Forest (Massachusetts) and Wind River (Washington). Click a tree to see its data.

{% include click-gif.html video="/assets/tree-crown-atlas-demo.mp4" poster="/assets/tree-crown-atlas-poster.jpg" alt="Aerial view of a forest. Tree crown outlines appear, coloured by height. Single trees show their height and crown size." w="960" h="540" eager="true" duration="0:56" %}

{% include project-meta.html skills="Aerial object detection, Segmentation, LiDAR, Web mapping" data="NEON aerial images and LiDAR, NeonTreeEvaluation, NEON hand-drawn crowns (all CC BY 4.0)" more="/tree-crown-atlas/" more_label="Open the TreeCrownAtlas map" %}

### Results

On held-out NEON test plots, scored once:

* Finds trees with an F1 score of 0.768 on 154 NeonTreeEvaluation plots at 21 sites. DeepForest, the standard open-source tree detector, gets 0.728.
* Crown outlines match 2,023 hand-drawn crowns on 38 plots with an F1 score of 0.752 at IoU 0.6. DeepForest gets 0.629.
* All settings come from separate development plots, before the final run.

</section>

<section class="project" id="measure-from-one-photo" markdown="1">

## Measure from One Photo {#measure-from-one-photo-title}

Give it one ordinary photo. It returns a metric depth map, a rotatable 3D point cloud, the distance to every car, person and cyclist, and the real distance between any two points you click. No calibration or camera details needed: the model predicts the focal length from the image.

{% include click-gif.html video="/assets/measure-one-photo-demo.mp4" poster="/assets/measure-one-photo-poster.jpg" alt="One street photo turned into distance labels on cars and people, a click-to-measure line, and a rotatable 3D point cloud" w="960" h="570" duration="1:28" %}

{% include project-meta.html skills="Monocular depth estimation, Instance segmentation, 3D point clouds" data="KITTI 3D object benchmark, with Velodyne LiDAR as ground truth" %}

### Results

On 3,669 held-out KITTI frames, scored once against LiDAR:

* Distance to each detected object is within 6.4% of LiDAR on average (median 4.5%, mean error 1.8 m); 81.5% of objects are within 10%.
* Finds 84.5% of the 19,067 labelled vehicles, pedestrians and cyclists, and 89% of cars.
* Distance between two objects has a median error of 8.0%.
* KITTI was not in the depth model's training data. Every setting was chosen on 100 separate development frames before the final run.

</section>

<section class="project" id="visual-document-qa" markdown="1">

## Visual Document QA {#visual-document-qa-title}

Ask a question about a set of PDF reports, or upload your own PDF. You get the answer, the page it came from, and the value marked on that page. Retrieval works on page images, so tables and charts are found as they appear. Version 2 is a service with a web UI and a REST API on one cloud GPU, with a median answer time of 4.2 s. A new version goes live only when it passes a 30-question evaluation gate in CI/CD, and each question is traced in W&B.

{% include click-gif.html video="/assets/visual-doc-qa-demo-v5.mp4" poster="/assets/visual-doc-qa-poster-v5.jpg" alt="Asking questions about WHO and World Bank reports and an uploaded PDF, each answer shown with its cited page and the value marked, then the API docs and the release gate" w="960" h="540" duration="1:37" %}

{% include project-meta.html skills="Document retrieval, Vision-language models, RAG, Model serving, CI/CD" data="WHO Malaysia COVID-19 situation reports, World Bank and DOSM reports, ViDoRe V3" code="MoAbbasid/visual-doc-qa" demo="Visual Document QA demo access" %}

### Results

Test questions held out and scored once:

* ViDoRe V3 (human-written reference answers): 58% correct on HR (223 questions) and 62.5% on Finance-EN (216). The ViDoRe V3 paper reports 61–66% (HR) and 59.5–67.3% (Finance-EN) for Qwen3-VL-235B, GPT-5.2 and Gemini 3 Pro.
* 76% exact numeric match on 50 questions over 31 WHO situation reports (155 pages of narrative and tables).
* Page retrieval nDCG@10 of 68.0 (HR) and 72.1 (Finance-EN), reproducing EVIE's published result within a point.

</section>

<section class="project" id="roadwork-cone-mapping" markdown="1">

## RoadWork Cone Mapping {#roadwork-cone-mapping-title}

Detects traffic cones on dashcam frames from the CMU ROADWork dataset, estimates relative gaps between neighbouring cones, and maps cone counts along a GPS route in Los Angeles.

{% include click-gif.html video="/assets/roadwork-cone-mapping-demo.mp4" poster="/assets/roadwork-cone-mapping-poster.jpg" alt="Walkthrough of RoadWork Cone Mapping: detected cones with relative gaps, then a Los Angeles route map" w="720" h="422" duration="0:25" %}

{% include project-meta.html skills="Object detection, Model fine-tuning, GPS mapping" data="CMU ROADWork (ODC-Attribution)" code="MoAbbasid/roadwork-cone-mapping" more="/projects/roadwork-cone-mapping/" more_label="Interactive route maps" %}

### Results

* YOLO26s fine-tuned for 50 epochs reaches mAP50 0.747 (precision 0.804, recall 0.717) on 5,396 validation cones.
* Gaps are scaled from cone height assuming a 28 in cone, so they are relative, not calibrated distances.
* On a 30-frame stretch of Los Angeles, 63 cones were detected and mapped in capture order.

</section>

<section class="project" id="malaysia-seat-analytics" markdown="1">

## Malaysia Seat Analytics {#malaysia-seat-analytics-title}

A Streamlit dashboard joining open socio-economic data with GE-14 and GE-15 election results across all 222 Malaysian parliamentary constituencies.

{% include click-gif.html video="/assets/malaysia-seat-analytics-demo.mp4" poster="/assets/malaysia-seat-analytics-poster.jpg" alt="Walkthrough of the Malaysia Seat Analytics dashboard" w="880" h="519" duration="0:50" %}

{% include project-meta.html skills="Data analysis, Data joining, Interactive dashboards" data="DOSM and ElectionData.MY open data" %}

### What the data shows

* The median seat has a median household income of RM 5,350 a month, ranging from RM 2,851 (Kota Marudu, Sabah) to RM 15,867 (Segambut, Kuala Lumpur).
* 117 of 222 seats (52.7%) changed winning coalition between GE-14 and GE-15.
* Income and poverty are strongly negatively correlated at seat level (r = −0.64).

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
