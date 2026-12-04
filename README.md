<div align="center">

<img src="https://bucket.s3.silvercottage.dev/logos/foxinsearch/dist/svg/foxinsearch-logo-original.svg" width="128" height="128" alt="Foxinsearch logo" />

# **Foxinsearch**

_Client-side search for static sites, powered by Lunr._

[![MIT License](https://img.shields.io/badge/license-MIT-c2410c?style=flat-square&logo=github&labelColor=151515&logoColor=ffad66)](LICENSE)
[![GitHub Actions](https://img.shields.io/badge/CI-GitHub_Actions-c2410c?style=flat-square&logo=githubactions&labelColor=151515&logoColor=ffad66)](https://github.com/staticcanvas/foxinsearch/actions)
[![GitHub issues](https://img.shields.io/github/issues/staticcanvas/foxinsearch?style=flat-square&logo=github&labelColor=151515&color=c2410c&logoColor=ffad66)](https://github.com/staticcanvas/foxinsearch/issues)
[![GitHub releases](https://img.shields.io/badge/GitHub-Releases-c2410c?style=flat-square&logo=github&labelColor=151515&logoColor=ffad66)](https://github.com/staticcanvas/foxinsearch/releases)

[![npm version](https://img.shields.io/npm/v/@staticcanvas/foxinsearch?style=flat-square&logo=npm&labelColor=151515&color=c2410c&logoColor=ffad66)](https://www.npmjs.com/package/@staticcanvas/foxinsearch)
[![npm weekly downloads](https://img.shields.io/npm/dw/@staticcanvas/foxinsearch?style=flat-square&logo=npm&labelColor=151515&color=c2410c&logoColor=ffad66)](https://www.npmjs.com/package/@staticcanvas/foxinsearch)
[![JSR version](https://img.shields.io/jsr/v/%40staticcanvas/foxinsearch?style=flat-square&logo=jsr&labelColor=151515&color=c2410c&logoColor=ffad66)](https://jsr.io/@staticcanvas/foxinsearch)
[![jsDelivr](https://img.shields.io/badge/CDN-jsDelivr-c2410c?style=flat-square&logo=jsdelivr&labelColor=151515&logoColor=ffad66)](https://www.jsdelivr.com/package/npm/@staticcanvas/foxinsearch)

[![Documentation](https://img.shields.io/badge/docs-get_started-c2410c?style=flat-square&labelColor=151515)](docs/content/getting-started.md)
[![API reference](https://img.shields.io/badge/docs-API_reference-c2410c?style=flat-square&labelColor=151515)](docs/content/api.md)

</div>

---

## **Overview**

Foxinsearch connects a JSON index to a search input and a results container you provide. Lunr runs in the browser and ranks matching pages by relevance.

<details>
<summary><strong>Table of contents</strong></summary>

- [Overview](#overview)
- [Features](#features)
- [Index builder](#index-builder)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Build from source](#build-from-source)
- [Acknowledgments](#acknowledgments)
- [Resources](#resources)
- [Contributing](#contributing)
- [Links](#links)
- [Development and npm scripts](#development-and-npm-scripts)
- [License](#license)

</details>

## **Features**

- **Lunr search** supports full-text matching and field queries such as `title:install`.
- **Heading search and match highlighting** link to individual sections and show the words Lunr matched.
- **Tag and category filters** narrow results using front matter arrays and exact matches for dropdowns.
- **Pinned pages and icons** give visitors useful links before they type, with a configurable icon provider.
- **Configurable results** include term highlighting, excerpts, and a result limit.
- **Prebuilt indexes** move Lunr index construction into your site build.
- **Styled diagnostics** can report indexing and search events through the optional [Logcad adapter](docs/content/api.md#styled-diagnostics-with-logcad).
- **Optional TypeFlow animation** offers configurable title reveals with timing, cursors, and reduced-motion support.

## **Installation**

```sh
npm install @staticcanvas/foxinsearch@0.4.0 lunr
```

Foxinsearch needs Lunr available when you initialize it. See [Get started](docs/content/getting-started.md) for the browser script option.

## **Quick start**

Add a labelled search input and a results container to the page.

```html
<label for="foxin-input">Search this site</label>
<input id="foxin-input" type="search" />
<div id="foxin-results"></div>
```

Run the browser module after those elements exist.

```js
import lunr from "lunr";
import { FoxinSearch } from "@staticcanvas/foxinsearch";

globalThis.lunr = lunr;

const search = new FoxinSearch({ searchDataUrl: "./search.json" });
await search.init();
```

Serve `search.json` beside the page. The index is an array of records with `title`, `url`, and `content`. Set `excerpt` to control the displayed summary. Follow the [index guide](docs/content/index-format.md) for a complete record and a Hugo generator.

## **Build from source**

```sh
git clone https://github.com/staticcanvas/foxinsearch.git
cd foxinsearch
npm ci
npm run lint
npm test
npm run build
```

To test changes from a checkout, run `npm pack` in `dist/foxinsearch/` and install the tarball in a test project.

For the docs preview, install Hugo 0.171.0 and run `npm run docs:serve`. The docs use Foxinsearch to search their own content.

## **Index builder**

Generate a Lunr index from your site's JSON records. With Foxinsearch installed, run the CLI with Bun.

```sh
bun x --bun --no-install --package @staticcanvas/foxinsearch foxinsearch-index public/search.json public/search-index.json
```

The [index guide](docs/content/index-format.md#prebuild-a-large-index) covers piping JSON, integrating the builder into a site build, and using `prebuildFoxinSearchIndex()` with your own data.

## **Acknowledgments**

- [Lunr](https://lunrjs.com/) provides the browser search engine.
- [TypeFlow](https://www.npmjs.com/package/@staticcanvas/typeflow) provides the optional title animation engine.
- [Lucide](https://lucide.dev/) supplies the icons for the docs search pins.
- [Hugo](https://gohugo.io/) builds the documentation and its JSON search index.
- [jsDelivr](https://www.jsdelivr.com/) and [UNPKG](https://unpkg.com/) serve the browser bundles.

## **Resources**

- [Getting started](docs/content/getting-started.md)
- [Search index](docs/content/index-format.md)
- [Pinned pages and icons](docs/content/pins.md)
- [TypeFlow animation](docs/content/animation.md)
- [Changelog](CHANGELOG.md)
- [Lunr queries](docs/content/queries.md)
- [Examples](docs/content/examples.md)
- [API reference](docs/content/api.md)
- [Changelog](CHANGELOG.md)

## **Contributing**

Open an [issue](https://github.com/staticcanvas/foxinsearch/issues) to discuss larger changes. For fixes and documentation updates, fork the repository, branch from `develop`, and run `npm run lint` and `npm run build` before opening a pull request against `develop`.

[![Open a pull request](https://img.shields.io/badge/GitHub-Open_Pull_Request-c2410c?style=for-the-badge&logo=github&labelColor=151515&logoColor=ffad66)](https://github.com/staticcanvas/foxinsearch/compare/develop...)

## **Links**

- [Source repository](https://github.com/staticcanvas/foxinsearch)
- [Issue tracker](https://github.com/staticcanvas/foxinsearch/issues)
- [npm package](https://www.npmjs.com/package/@staticcanvas/foxinsearch)
- [JSR package](https://jsr.io/@staticcanvas/foxinsearch)

## **Development and npm scripts**

| Script | Purpose |
| --- | --- |
| `npm run dev` | Watch source files and rebuild the library. |
| `npm run build` | Stage the publishable package in `dist/foxinsearch/`. |
| `npm run lint` / `npm run lint:fix` | Check source, tools, and docs scripts or apply automatic ESLint fixes. |
| `npm test` | Verify heading results, highlighting, and index compatibility. |
| `npm run docs:build` / `npm run docs:serve` | Build the docs and search index or preview the docs locally. |
| `npm run serve:example` | Build and serve the standalone example. |
| `npm run changelog -- -RivetRoot /path/to/rivet` | Use Rivet to update the changelog, its Hugo JSON data, and draft release notes. |
| `npm run index:build -- search.json search-index.json` | Generate a prebuilt Lunr index with Node. |
| `bun run index:build:bun search.json search-index.json` | Run the same builder with Bun. |
| `npm run release:prepare` | Validate the staged package and prepare release assets. |

Supply a Rivet checkout with `-RivetRoot` or the `RIVET_ROOT` environment variable. Use `-DryRun` to preview the update.

## **License**

Distributed under the [MIT License](LICENSE).
