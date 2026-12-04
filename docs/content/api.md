---
title: API reference
description: Look up options, Lunr field queries, and the optional TypeFlow adapter.
weight: 30
categories: [Reference]
tags: [constructor, options, selector, search, highlight, filters, debounce, TypeFlow, Logcad, logging]
---

## Constructor options

Pass an options object to `new FoxinSearch(options)`. The input, output, and loader accept DOM elements or CSS selectors.

| Option | Behaviour and default |
| --- | --- |
| `searchElement` | Search input. Defaults to `'#foxin-input'`. |
| `outputElement` | Results container. Defaults to `'#foxin-results'`. |
| `loaderElement` | Optional loading indicator. Defaults to `'#foxin-loader'`. |
| `lunr` | Lunr engine instance. Defaults to `globalThis.lunr`. |
| `searchDataUrl` | Index URL. Defaults to `'/search.json'`. Also loads prebuilt payloads. |
| `minSearchLength` | Minimum query length for full-text search. Defaults to `2`. |
| `maxResults` | Maximum number of results or pins. Defaults to `10`. |
| `pins` | Ordered pages shown for an empty query with no filters. Defaults to `[]`. |
| `renderIcon` | Optional function that receives an icon name and returns a DOM element or `null`. |
| `highlightTag` | HTML element used to highlight a matched term. Defaults to `'mark'`. |
| `searchTerm` | Initial query. Defaults to `''`. |
| `tag`, `category` | Filters for the initial query. Both default to `''`. |
| `searchDebounce` | Milliseconds to wait after typing. Defaults to `0`. Enter and direct `search()` calls run immediately. |
| `logger` | Optional diagnostic callback. Pass the result of `createFoxinLoggerLogcad()` for styled output. |
| `animation` | Optional result title adapter. |
| `animationLimit` | Maximum number of matching titles animated per search. Defaults to `5`. |
| `poweredbyBadge` | Shows attribution by default. Set to `false` to hide it. |

## Initialize and search

Call `await search.init()` after the elements exist and Lunr is available. Initialization fetches `searchDataUrl` and prepares the index. The results container displays a message if the fetch or index preparation fails.

Call `search.search(term, tag, category, options)` to update the results after initialization. The tag and category arguments use case-insensitive substring matching by default. Pass `{ exactFilters: true }` to match complete metadata values from a select menu. When both filters are provided, a record must match both. The method writes to the configured results container.

```js
search.search('title:install');
search.search('install', 'setup', 'guides');
search.search('', 'setup');
search.search('', 'setup', 'Guides', { exactFilters: true });
```

An empty query can show [pinned pages with icons]({{< relref "pins" >}}). An active metadata filter shows matching records.

Foxinsearch indexes `title`, `heading`, `content`, `excerpt`, `tags`, `category`, `collection`, and `search_enabled`. Use a field query such as `title:install` to target a field. Exclude pages when generating the JSON payload if they should be omitted from search. [Lunr query syntax](https://lunrjs.com/guides/searching.html)

## Headings and highlighted text

Add [section records]({{< relref "index-format#index-headings" >}}) for links to specific headings. Search the `heading` field to target them. The result shows the heading and its parent page.

Highlights come from the terms Lunr matched. This includes stems, wildcard matches, and fuzzy matches. When a raw document matches in its body beyond the excerpt, Foxinsearch can show a snippet around the match. Prebuilt indexes keep only compact display text.

`search()` returns the rendered result records and accepts a [Lunr Query callback]({{< relref "queries#build-a-query-in-javascript" >}}). Pass a result to `getResultPreview(result)` to get plain `title` and `excerpt` strings and their `titleRanges` and `excerptRanges`. Each pair contains the start offset and the exclusive end offset in the corresponding string.

## Optional animation

Install [TypeFlow](https://www.npmjs.com/package/@staticcanvas/typeflow) and pass `createFoxinAnimationTypeflow(TypeFlow, options)` as the `animation` option. The [animation guide]({{< relref "animation" >}}) covers installation, styles, timing and custom adapters.

## Styled diagnostics with Logcad

Foxinsearch accepts an optional `logger(action, message, detail)` callback. Use the Logcad adapter for styled output in DevTools. Install Logcad in the same project as Foxinsearch.

```sh
npm install @staticcanvas/logcad@^0.7.0
```

```js
import lunr from 'lunr';
import Logcad from '@staticcanvas/logcad';
import { FoxinSearch, createFoxinLoggerLogcad } from '@staticcanvas/foxinsearch';

const search = new FoxinSearch({
  lunr,
  searchDataUrl: '/search-index.json',
  logger: createFoxinLoggerLogcad(Logcad, { label: 'Docs search' }),
});
await search.init();
```

For browser scripts, pass the Logcad browser global to `window.foxinsearch.createFoxinLoggerLogcad()` from the UMD bundle. Omit `logger` to disable verbose diagnostics.

The logger reports index format, record counts, timings, whether filters were active, pinned results, and errors. Search events report counts and filter flags without including query or result text.

| Adapter option | Default | Effect |
| --- | --- | --- |
| `label` | `'Foxinsearch'` | Names the logger in DevTools. |
| `trace` | `false` | Adds call stacks to the diagnostic output when enabled. |
| `persistHistory` | `false` | Enables Logcad's browser history and diagnostic events when set to `true`. |

[Logcad package](https://www.npmjs.com/package/@staticcanvas/logcad)

## Rendering and links

The default renderer escapes indexed text and checks the protocol of result links. If you supply custom rendering, use text nodes for index content and validate result destinations.
