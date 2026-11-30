---
layout: page
permalink: /blogs/index.html
title: Writing
lede: Notes and longer write-ups. Most are cross-posted on Medium.
---

<ul class="index-list">
{% for post in site.posts %}
  <li><a href="{{ post.url }}">{{ post.title }}</a><span>{{ post.date | date: "%-d %B %Y" }}</span></li>
{% endfor %}
</ul>
