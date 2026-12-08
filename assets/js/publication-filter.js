import { highlightSearchTerm } from "./highlight-search-term.js";

const input = document.getElementById("bibsearch");
const bibliography = document.getElementById("publication-list");
const status = document.getElementById("publication-filter-status");

function normalize(text) {
  return text.normalize().trim().replace(/\s+/g, " ").toLowerCase();
}

const groups = Array.from(bibliography.querySelectorAll("ol.bibliography"), (list) => ({
  list,
  heading: list.previousElementSibling,
  entries: Array.from(list.children, (element) => ({ element, text: normalize(element.textContent) })),
}));

function filterPublications() {
  const search = normalize(input.value);
  let matches = 0;
  for (const { list, heading, entries } of groups) {
    let groupMatches = 0;
    for (const { element, text } of entries) {
      element.hidden = !text.includes(search);
      if (!element.hidden) groupMatches++;
    }
    list.hidden = groupMatches === 0;
    if (heading?.matches("h2.bibliography")) heading.hidden = list.hidden;
    matches += groupMatches;
  }

  if (CSS.highlights) highlightSearchTerm({ search, selector: "#publication-list ol.bibliography > li:not([hidden])" });
  status.textContent = matches === 0 ? "No publications found." : matches === 1 ? "1 publication" : `${matches} publications`;
}

function readFragment() {
  const fragment = window.location.hash.slice(1);
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
}

function applyLocation() {
  const fragment = readFragment();
  const target = document.getElementById(fragment);
  const isPublication = target?.matches(".bibliography > li [id]") && bibliography.contains(target);
  const query = new URLSearchParams(window.location.search).get("q");
  input.value = isPublication ? "" : (query ?? fragment);
  filterPublications();
  if (isPublication) target.scrollIntoView();
}

input.addEventListener("input", filterPublications);
window.addEventListener("hashchange", applyLocation);
applyLocation();
