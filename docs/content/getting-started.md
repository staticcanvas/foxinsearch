---
title: Get started
description: Add search to a static page with the published 0.3.1 browser bundle or npm package.
weight: 10
keywords: [install, CDN, npm, Lunr, browser]
---

## Use script tags

Put the following in an HTML page. Foxinsearch expects a Lunr global when you call `init()`, so load Lunr first.

```html
<label for="foxin-input">Search this site</label>
<input id="foxin-input" type="search">
<div id="foxin-results"></div>

<script src="https://cdn.jsdelivr.net/npm/lunr@2.3.9/lunr.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@staticcanvas/foxinsearch@0.3.1/dist/foxinsearch.min.js"></script>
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
npm install @staticcanvas/foxinsearch@0.3.1 lunr
```

Keep the same HTML elements. Run the module in the browser after those elements exist.

```js
import lunr from 'lunr';
import { FoxinSearch } from '@staticcanvas/foxinsearch';

globalThis.lunr = lunr;

const search = new FoxinSearch({ searchDataUrl: './search.json' });
await search.init();
```

The published 0.3.1 package on [JSR](https://jsr.io/@staticcanvas/foxinsearch) has a UMD root entry. Use the browser or npm example above for the corresponding global or named import.

## Try the development build

This docs site uses the current checkout. [Prebuilt indexes]({{< relref "index-format#prebuild-a-large-index" >}}), [typing debounce]({{< relref "api#constructor-options" >}}), and [optional TypeFlow animation]({{< relref "api#optional-animation" >}}) are available in that build. To try the npm artifact, build it with `npm run build`, run `npm pack` from `dist/foxinsearch/`, and install the resulting tarball in your test project.
