<div align="center">

<img src="https://bucket.s3.silvercottage.dev/logos/foxinsearch/dist/svg/foxinsearch-logo-original.svg" width="64" height="64" alt="Foxinsearch logo" />

# **@staticcanvas/foxinsearch**

_Client-side search for static sites, powered by Lunr._

[![npm version](https://img.shields.io/npm/v/@staticcanvas/foxinsearch?style=flat-square&logo=npm&labelColor=151515&color=c2410c&logoColor=ffad66)](https://www.npmjs.com/package/@staticcanvas/foxinsearch)
[![JSR version](https://img.shields.io/jsr/v/%40staticcanvas/foxinsearch?style=flat-square&logo=jsr&labelColor=151515&color=c2410c&logoColor=ffad66)](https://jsr.io/@staticcanvas/foxinsearch)
[![MIT License](https://img.shields.io/badge/license-MIT-c2410c?style=flat-square&logo=github&labelColor=151515&logoColor=ffad66)](https://github.com/staticcanvas/foxinsearch#license)

</div>

---

## **Features**

- Full-text search over a site-generated JSON index.
- Field queries, tag and category filters, highlighted titles, and excerpts.
- Browser script and ESM entry points. Features include heading search, Lunr-match highlighting, front matter filters, pinned pages with icons, prebuilt indexes, configurable TypeFlow animation, and optional Logcad diagnostics.

## **Installation**

```sh
npm install @staticcanvas/foxinsearch lunr
```

## **Quick start**

Create the search elements.

```html
<label for="foxin-input">Search this site</label>
<input id="foxin-input" type="search" />
<div id="foxin-results"></div>
```

Initialize Foxinsearch in a browser module after the elements exist.

```js
import lunr from "lunr";
import { FoxinSearch } from "@staticcanvas/foxinsearch";

globalThis.lunr = lunr;

const search = new FoxinSearch({ searchDataUrl: "./search.json" });
await search.init();
```

Serve the sample `search.json` beside the page and try searching for `installation`.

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

If the widget runs on pages in different directories, use result URLs with your site's deployment prefix, such as `/my-site/installation/`.

## **Script tags**

Use these scripts after the same HTML elements. Update the pinned Foxinsearch version when you upgrade.

```html
<script src="https://cdn.jsdelivr.net/npm/lunr@2.3.9/lunr.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@staticcanvas/foxinsearch@0.4.0/dist/foxinsearch.min.js"></script>
<script>
  const search = new window.FoxinSearch({ searchDataUrl: "./search.json" });
  search.init();
</script>
```

## **Prebuilt indexes and TypeFlow**

Run the package executable to prebuild a Lunr index from your site’s search records.

```sh
npm exec -- foxinsearch-index search.json search-index.json
# Or run it with Bun
bun x --bun --no-install --package @staticcanvas/foxinsearch foxinsearch-index search.json search-index.json
```

Point `searchDataUrl` at the generated file. See the [index guide](https://staticcanvas.github.io/foxinsearch/index-format/#prebuild-a-large-index) for stdin, build pipelines, and custom scripts. To animate result titles, install `@staticcanvas/typeflow` and pass its default export to `createFoxinAnimationTypeflow(TypeFlow, { typeStyle: 'word-fade', wordStagger: 28 })`. Use the returned adapter as the `animation` option.

Use the [Logcad adapter](https://staticcanvas.github.io/foxinsearch/api/#styled-diagnostics-with-logcad) to enable styled index and search diagnostics in DevTools.

## **Documentation**

See the [project README](https://github.com/staticcanvas/foxinsearch#readme) for the index guide, API reference, and local scripts.

## **License**

MIT
