---
layout: page
permalink: /publications/
title: Publications
description: Scientific publications by Alessio Fagioli.
nav: true
nav_order: 2
---

{% if site.bib_search %}

<div class="publication-filter">
  <label for="bibsearch">Filter publications</label>
  <input type="search" id="bibsearch" placeholder="Search by title, author or year" spellcheck="false" autocomplete="off" aria-controls="publication-list">
  <p id="publication-filter-status" role="status"></p>
</div>
<script type="module" src="{{ '/assets/js/publication-filter.js' | relative_url | bust_file_cache }}"></script>

{% endif %}

<div class="publications" id="publication-list">

{% bibliography %}

</div>
