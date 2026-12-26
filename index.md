---
layout: page
title: About me
description: "Computer vision researcher at Multimedia University Malaysia working on utility pole safety, detection and vision-language models. Projects and papers."
---

I'm a graduate research assistant at [Multimedia University Malaysia](https://www.mmu.edu.my), where I'm doing a Master's in Information Technology. I work on computer vision for inspecting infrastructure. My thesis is **Utility Pole Safety Assessment from Visual Data**.

At Telekom Malaysia R&D I built and tested vision models for practical safety tasks. Before that I was a full-stack developer in telecom, building microservices and APIs.

## Projects

<ul class="work">
  <li>
    <a class="work__item" href="/projects/#tree-crown-atlas">
      <span class="work__thumb"><img src="/assets/thumbs/tree-crown-atlas.jpg" alt="Aerial image of a forest canopy" width="320" height="192" loading="eager"><img class="work__after" src="/assets/thumbs/tree-crown-atlas-after.jpg" alt="" width="320" height="192" loading="lazy"><span class="work__label">F1 0.768</span></span>
      <span class="work__text"><span class="work__title">TreeCrownAtlas</span><span class="work__desc">Every tree in two forests, found and measured from the air</span></span>
    </a>
  </li>
  <li>
    <a class="work__item" href="/projects/#measure-from-one-photo">
      <span class="work__thumb"><img src="/assets/thumbs/measure-one-photo.jpg" alt="Street photo with detected people and measured distances between them" width="320" height="192" loading="lazy"><img class="work__after" src="/assets/thumbs/measure-one-photo-after.jpg" alt="" width="320" height="192" loading="lazy"><span class="work__label">6.4% vs LiDAR</span></span>
      <span class="work__text"><span class="work__title">Measure from One Photo</span><span class="work__desc">Real distances and a 3D view from a single photo</span></span>
    </a>
  </li>
  <li>
    <a class="work__item" href="/projects/#visual-document-qa">
      <span class="work__thumb"><img src="/assets/thumbs/visual-doc-qa.jpg" alt="A question about the COVID-19 positivity rate in Johor typed into the document question-answering app" width="320" height="192" loading="lazy"><img class="work__after" src="/assets/thumbs/visual-doc-qa-after.jpg" alt="" width="320" height="192" loading="lazy"><span class="work__label">58% ViDoRe HR</span></span>
      <span class="work__text"><span class="work__title">Visual Document QA</span><span class="work__desc">Answers questions about PDF reports and shows the source page</span></span>
    </a>
  </li>
  <li>
    <a class="work__item" href="/projects/#roadwork-cone-mapping">
      <span class="work__thumb"><img src="/assets/thumbs/roadwork-cone-mapping.jpg" alt="Dashcam frame with detected traffic cones and the gap between two of them" width="320" height="192" loading="lazy"><img class="work__after" src="/assets/thumbs/roadwork-cone-mapping-after.jpg" alt="" width="320" height="192" loading="lazy"><span class="work__label">mAP50 0.747</span></span>
      <span class="work__text"><span class="work__title">RoadWork Cone Mapping</span><span class="work__desc">Finds traffic cones in dashcam frames and maps them</span></span>
    </a>
  </li>
  <li>
    <a class="work__item" href="/projects/#malaysia-seat-analytics">
      <span class="work__thumb"><img src="/assets/thumbs/malaysia-seat-analytics.jpg" alt="Table of Malaysian parliamentary seats with population and income figures" width="320" height="192" loading="lazy"><img class="work__after" src="/assets/thumbs/malaysia-seat-analytics-after.jpg" alt="" width="320" height="192" loading="lazy"><span class="work__label">222 seats</span></span>
      <span class="work__text"><span class="work__title">Malaysia Seat Analytics</span><span class="work__desc">Income, poverty and election results for every parliamentary seat</span></span>
    </a>
  </li>
</ul>

## Publications

<ul class="pubs">
  <li>
    <p class="pubs__title"><a href="https://doi.org/10.62527/joiv.8.4.3039">Deep Learning-based Utility Pole Safety Assessment from Visual Data</a></p>
    <p>Detects utility poles and classifies safety clearance violations from images. Custom augmented dataset, YOLOv8 backbone, 83% compliance classification accuracy.</p>
    <p>Mohamed Abbas M. Elsayed, Noramiza Hashim, Abdul Aziz Abdul Rahman, Mohamed Alhayek. <em>International Journal on Informatics Visualization</em> 8(4), 2370-2379, 2024.</p>
  </li>
  <li>
    <p class="pubs__title">Feature-Based Utility Pole Assessment under Occlusion Using Detection and Vision-Language Models</p>
    <p>Compares YOLO and CLIP feature representations for pole assessment under increasing occlusion, for classification and retrieval with few labels. <em>In preparation</em>.</p>
  </li>
</ul>

## Research interests

<ul class="tags">
  <li>Object detection</li>
  <li>Vision-language models</li>
  <li>Few-shot adaptation</li>
  <li>Occlusion evaluation</li>
  <li>Infrastructure inspection</li>
</ul>

## Writing

<ul class="index-list">
{% for post in site.posts %}
  <li><a href="{{ post.url }}">{{ post.title }}</a><span>{{ post.date | date: "%B %Y" }}</span></li>
{% endfor %}
</ul>
