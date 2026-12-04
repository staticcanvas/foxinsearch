---
title: Pinned pages
description: Give visitors a few useful links when they open search with an empty input.
weight: 50
categories: [Guides]
tags: [pins, icons, Lucide, UX]
---

## Choose which pages appear first

Foxinsearch shows `pins` in the order you supply when the query is empty and neither metadata filter is active. Pins count toward `maxResults`. Include a `title` and `url` for each pin, plus an optional `excerpt` and `icon` name.

```js
const search = new FoxinSearch({
  searchDataUrl: '/search.json',
  pins: [
    {
      title: 'Get started',
      url: '/getting-started/',
      excerpt: 'Install Foxinsearch and run your first search.',
      icon: 'book-open',
    },
    {
      title: 'Examples',
      url: '/examples/',
      icon: 'terminal',
    },
  ],
  renderIcon,
});
await search.init();
```

A pin can link to any page or heading. Include the page in your JSON index if you also want Lunr to return it for a query. The first three links you see in this site’s empty palette are pins. {{< try-search "" "Open search" >}}

## Add Lucide icons

The docs use Lucide’s outline icons for Get started, Examples and Changelog. Download the SVG files you need, copy them into your site’s `/icons/` directory, and map your pin names to those files. [Lucide icon library](https://lucide.dev/icons/)

```js
const icons = new Map([
  ['book-open', '/icons/book-open.svg'],
  ['terminal', '/icons/terminal.svg'],
]);

function renderIcon(name) {
  const src = icons.get(name);
  if (!src) return null;

  const icon = document.createElement('img');
  icon.src = src;
  icon.width = 18;
  icon.height = 18;
  icon.alt = '';
  return icon;
}
```

Define the icon map before initializing search. Use the same setup with any icon library that can return a DOM element, including an inline SVG. Foxinsearch wraps the icon in `.foxin-result-icon` and presents it as decoration to assistive technology. Put the destination’s name in `title`.
