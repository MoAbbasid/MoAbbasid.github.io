---
layout: page
permalink: /blogs/index.html
title: Writing
description: "Notes by Mohamed Abbas Elsayed on building computer vision and AI systems."
lede: Notes on building AI systems.
---

<ul class="index-list">
{% for post in site.posts %}
  <li><a href="{{ post.url }}">{{ post.title }}</a><span>{{ post.date | date: "%-d %B %Y" }}</span></li>
{% endfor %}
</ul>
