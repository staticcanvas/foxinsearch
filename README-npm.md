# Foxinsearch

Add Lunr-powered search to a static site with a JSON file, a search input, and a results container.

## Install

```sh
npm install @staticcanvas/foxinsearch lunr
```

Create the search elements.

```html
<label for="foxin-input">Search this site</label>
<input id="foxin-input" type="search">
<div id="foxin-results"></div>
```

Initialize Foxinsearch in a browser module after the elements exist.

```js
import lunr from 'lunr';
import { FoxinSearch } from '@staticcanvas/foxinsearch';

globalThis.lunr = lunr;

const search = new FoxinSearch({ searchDataUrl: './search.json' });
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

For 0.3.1, generate the index from trusted site content. If the widget runs on pages in different directories, use result URLs with your site's deployment prefix, such as `/my-site/installation/`.

## Script tags

Use these scripts after the same HTML elements. Update the pinned Foxinsearch version when you upgrade.

```html
<script src="https://cdn.jsdelivr.net/npm/lunr@2.3.9/lunr.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@staticcanvas/foxinsearch@0.3.1/dist/foxinsearch.min.js"></script>
<script>
  const search = new window.FoxinSearch({ searchDataUrl: './search.json' });
  search.init();
</script>
```

## Prebuilt indexes and TypeFlow

Use a tarball built from the development checkout to try these features before their registry release.

```sh
npm exec -- foxinsearch-index search.json search-index.json
```

Point `searchDataUrl` at the generated file. To animate result titles, install `@staticcanvas/typeflow` and pass its default export to `createFoxinAnimationTypeflow(TypeFlow)`. Use the returned adapter as the `animation` option.

[Source and issues](https://github.com/staticcanvas/foxinsearch) · [JSR package](https://jsr.io/@staticcanvas/foxinsearch)

MIT
