---
title: API reference
description: Look up options, Lunr field queries, and the optional TypeFlow adapter.
weight: 30
keywords: [constructor, options, selector, search, highlight, filters, debounce, TypeFlow]
---

## Constructor options

Pass an options object to `new FoxinSearch(options)`. The input, output, and loader accept DOM elements or CSS selectors.

| Option | Behaviour and default |
| --- | --- |
| `searchElement` | Search input. Defaults to `'#foxin-input'`. |
| `outputElement` | Results container. Defaults to `'#foxin-results'`. |
| `loaderElement` | Optional loading indicator in the development build. Defaults to `'#foxin-loader'`. |
| `searchDataUrl` | Index URL. Defaults to `'/search.json'`. The development build also loads prebuilt payloads. |
| `minSearchLength` | Minimum query length for full-text search. Defaults to `2`. |
| `maxResults` | Maximum number of rendered results. Defaults to `10`. |
| `highlightTag` | HTML element used to highlight a matched term. Defaults to `'mark'`. |
| `searchTerm` | Initial query in the development build. Defaults to `''`. |
| `tag`, `category` | Filters for the initial query in the development build. Both default to `''`. |
| `searchDebounce` | Milliseconds to wait after typing in the development build. Defaults to `0`. Enter and direct `search()` calls run immediately. |
| `poweredbyBadge` | Shows attribution by default. Set to `false` to hide it in the development build. |

## Initialize and search

Call `await search.init()` after the elements exist and Lunr is available. Initialization fetches `searchDataUrl` and prepares the index. The results container displays a message if the fetch or index preparation fails.

Call `search.search(term, tag, category)` to update the results after initialization. The optional tag and category arguments use case-insensitive substring matching. The method writes to the configured results container.

```js
search.search('title:install');
search.search('install', 'setup', 'guides');
search.search('', 'setup');
```

Lunr indexes `title`, `content`, `excerpt`, `tags`, `category`, `collection`, and `search_enabled`. Use a field query such as `title:install` to target a field. Exclude pages when generating the JSON payload if they should be omitted from search. [Lunr query syntax](https://lunrjs.com/guides/searching.html)

## Optional animation

In the development build, result titles appear immediately by default. Install [TypeFlow](https://www.npmjs.com/package/@staticcanvas/typeflow) separately and pass an adapter to enable animation.

```js
import lunr from 'lunr';
import TypeFlow from '@staticcanvas/typeflow';
import { FoxinSearch, createFoxinAnimationTypeflow } from '@staticcanvas/foxinsearch';

globalThis.lunr = lunr;

const search = new FoxinSearch({
  searchDataUrl: './search.json',
  animation: createFoxinAnimationTypeflow(TypeFlow),
  animationLimit: 3,
});
await search.init();
```

For script tags, pass `window.TypeFlow` to `window.foxinsearch.createFoxinAnimationTypeflow()` from the development UMD bundle. Foxinsearch honours reduced motion and animates up to five titles by default. Change that count with `animationLimit`.

A custom adapter implements `animateTitle(titleElement)`. It can return a cleanup function to cancel its work and restore the title when Foxinsearch replaces or hides the results.

## Published renderer

The 0.3.1 renderer expects a trusted, site-generated index. Review the renderer before passing it query text supplied through a URL. The development renderer displays indexed text as text and checks result link protocols.
