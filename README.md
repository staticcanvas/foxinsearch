# Foxinsearch

Foxinsearch adds client-side search to static sites. Give it a JSON file, an input, and a results container. It uses Lunr to rank matches and supports field queries and tag or category filters.

[Get started](docs/content/getting-started.md) · [Index format](docs/content/index-format.md) · [API reference](docs/content/api.md) · [npm](https://www.npmjs.com/package/@staticcanvas/foxinsearch) · [JSR](https://jsr.io/@staticcanvas/foxinsearch)

## Quick start

Install the published package and Lunr.

```sh
npm install @staticcanvas/foxinsearch@0.3.1 lunr
```

Add a labelled search input with ID `foxin-input` and a results container with ID `foxin-results`. Run the browser module after the elements exist.

```js
import lunr from 'lunr';
import { FoxinSearch } from '@staticcanvas/foxinsearch';

globalThis.lunr = lunr;

const search = new FoxinSearch({ searchDataUrl: './search.json' });
await search.init();
```

Serve `search.json` beside the page. The index is an array of records with `title`, `url`, and `content`. Use an `excerpt` to control the summary. For a complete HTML example using script tags, see [Get started](docs/content/getting-started.md).

## Work from a checkout

npm and JSR currently carry **0.3.1**. The development build adds an optional [TypeFlow adapter](docs/content/api.md#optional-animation) and a [prebuilt-index format](docs/content/index-format.md#prebuild-a-large-index). To try the development npm build locally, run `npm ci` and `npm run build`, then install a tarball packed from `dist/foxinsearch/` into your test project.

Run the docs locally with Node.js 24 and Hugo 0.171.0.

```sh
npm ci
npm run docs:serve
```

`npm run docs:build` builds the GitHub Pages project site into `public/`. The site uses the Foxinsearch source and locked Lunr version to search its own content.

Open issues and pull requests on [GitHub](https://github.com/staticcanvas/foxinsearch). Target `develop` for contributions. See [GitHub Actions setup](docs/CI_SETUP.md) for the script reference and publishing workflow.

[MIT license](LICENSE)
