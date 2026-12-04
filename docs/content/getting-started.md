---
title: Get started
description: Add search to a static page with the browser bundle, npm package, or JSR package.
weight: 10
categories: [Guides]
tags: [install, CDN, npm, Lunr, browser]
---

## Set up Lunr

Lunr provides the browser search index. Install it from npm for a bundled site, or load its browser build with a script tag. Use the same Lunr version when prebuilding and loading an index. [Lunr.js](https://lunrjs.com/) · [Lunr installation guide](https://lunrjs.com/guides/getting_started.html#installation)

## Use script tags

Put the following in an HTML page. Foxinsearch expects a Lunr global when you call `init()`, so load Lunr first.

```html
<label for="foxin-input">Search this site</label>
<input id="foxin-input" type="search">
<div id="foxin-results"></div>

<script src="https://cdn.jsdelivr.net/npm/lunr@2.3.9/lunr.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@staticcanvas/foxinsearch@0.4.0/dist/foxinsearch.min.js"></script>
<script>
  const search = new window.FoxinSearch({ searchDataUrl: './search.json' });
  search.init();
</script>
```

## Add a sample index

Save this as `search.json` beside the HTML page. Serve the directory over HTTP and type `installation`. Change the sample URL to a page in your site.

```json
[
  {
    "title": "Installation",
    "url": "./installation/",
    "content": "Learn how to install and configure Foxinsearch.",
    "excerpt": "Set up Foxinsearch."
  }
]
```

For a shared search widget, [generate deployment-aware URLs]({{< relref "index-format#record-format" >}}) so results work from any page.

## Use a browser bundler

```sh
npm install @staticcanvas/foxinsearch@0.4.0 lunr
```

Keep the same HTML elements. Run the module in the browser after those elements exist.

```js
import lunr from 'lunr';
import { FoxinSearch } from '@staticcanvas/foxinsearch';

const search = new FoxinSearch({ lunr, searchDataUrl: './search.json' });
await search.init();
```

Install through JSR with `npx jsr add @staticcanvas/foxinsearch@0.4.0` and install Lunr separately. The JSR ESM entry supports the same named import.

## Add a stylesheet

Import `@staticcanvas/foxinsearch/themes/foxin.css` in your browser bundler or [load it from jsDelivr](https://cdn.jsdelivr.net/npm/@staticcanvas/foxinsearch@0.4.0/themes/css/foxin.css). Apply `foxin-input` to the search input and `foxin-results` to the results container. The [styling example]({{< relref "examples#style-the-search" >}}) shows how to override the default result styles.

## Try the development build

Build the package with `npm run build` and use `npm pack` from `dist/foxinsearch/` to install a local tarball in your test project.
