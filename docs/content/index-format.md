---
title: Search index
description: Define searchable records and generate search.json at build time.
weight: 20
categories: [Reference]
tags: [JSON, Hugo, Jekyll, Eleventy, content, collection]
---

## Record format

Serve a JSON array. Supply a title, a destination URL, and plain-text content. An excerpt is recommended. Tags, categories and collection are optional metadata.

```json
[
  {
    "title": "Installation",
    "url": "./installation/",
    "content": "Learn how to install and configure Foxinsearch.",
    "excerpt": "Set up Foxinsearch.",
    "tags": ["setup"],
    "categories": ["Guides", "Reference"],
    "collection": "docs"
  }
]
```

Relative result links resolve against the page where the search runs. For search shared by multiple pages, emit URLs with your site’s deployment prefix, such as `/my-project/installation/`.

## Add front matter for filters

Add `tags` and `categories` to each page’s front matter using the values visitors should see in your filters.

```yaml
---
title: Installation
tags: [setup, lunr]
categories: [Guides, Reference]
---
```

Include both fields when generating the search JSON. Foxinsearch accepts arrays of tags and categories, as well as the legacy singular `category` field and string tags. Lunr indexes the values in `tags` and `category`, so a query can include `+tags:setup +category:guides`. To build a select menu, call `search.search(term, tag, category, { exactFilters: true })`. With an empty term, Foxinsearch lists matching records by index order. See [the API reference]({{< relref "api#initialize-and-search" >}}) for filter behaviour.

## Index headings

add a `sections` array to a page record to search its headings and section text separately. Give each section the `id` of an existing HTML heading and a plain-text `title`. Foxinsearch appends the ID to the page URL and shows the parent page in the result.

```json
[
  {
    "title": "Search setup",
    "url": "/my-project/setup/",
    "content": "Configure search for your static site.",
    "tags": ["setup"],
    "categories": ["Guides", "Reference"],
    "sections": [
      {
        "id": "install-lunr",
        "title": "Install Lunr",
        "content": "Add Lunr to your page before initializing Foxinsearch."
      }
    ]
  }
]
```

The corresponding page needs a heading such as `<h2 id="install-lunr">Install Lunr</h2>`. This result opens `/my-project/setup/#install-lunr`. Section records inherit the parent’s metadata. Supply a section’s own `tags`, `categories`, `category`, `collection`, or `excerpt` to customise it.

Use the page introduction or summary for the parent `content` when each section already has its own body. This keeps the same body text from producing duplicate page and section hits. `title:` targets page titles and `heading:` targets section titles. Required terms in a Lunr query must match within the same record.

## Generate the index with Hugo

Configure the home page to emit a JSON file alongside HTML.

```toml
[outputs]
  home = ['html', 'json']

[outputFormats.json]
  baseName = 'search'
```

This site uses the following `layouts/home.json` template. It reads the rendered headings and their IDs, associates each heading with the content that follows it, and uses Hugo’s project-aware page URLs.

{{< hugo-index >}}

Hugo normally generates IDs for Markdown headings. You can also assign explicit IDs to keep section links stable when editing headings. [Hugo heading fragments](https://gohugo.io/methods/page/fragments/)

## Generate records with Eleventy or Jekyll

Both examples emit page records. Add [heading records](#index-headings) using the IDs from your rendered content when you want deeper results. Use a published-pages collection or filter out drafts and private content.

### Eleventy

Install `html-to-text` as a development dependency, then add `search.11ty.js` to your Eleventy input directory. This ESM example uses Eleventy’s URL filter so the index respects the configured path prefix.

```js
import { convert } from "html-to-text";

export const data = {
  permalink: "/search.json",
  layout: false,
  eleventyExcludeFromCollections: true,
};

export function render({ collections }) {
  const records = collections.all
    .filter(item => item.page.url && item.data.title && !item.data.search_exclude)
    .map(item => ({
      title: item.data.title,
      url: this.url(item.page.url),
      content: convert(item.content, { wordwrap: false }),
      excerpt: item.data.description,
      tags: item.data.tags,
      categories: item.data.categories,
    }));
  return JSON.stringify(records);
}
```

[Eleventy collections](https://www.11ty.dev/docs/collections/) · [Eleventy URL filter](https://www.11ty.dev/docs/filters/url/)

### Jekyll

Add `search.json` at the root of your Jekyll site. The `relative_url` filter applies your configured `baseurl`.

```liquid
---
layout: null
permalink: /search.json
search_exclude: true
---
{%- assign records = site.pages | concat: site.posts -%}
{%- assign records = records | where_exp: "entry", "entry.title and entry.search_exclude != true" -%}
[
{%- for entry in records %}
  {
    "title": {{ entry.title | jsonify }},
    "url": {{ entry.url | relative_url | jsonify }},
    "content": {{ entry.content | markdownify | strip_html | normalize_whitespace | jsonify }},
    "excerpt": {{ entry.description | default: "" | jsonify }},
    "tags": {{ entry.tags | jsonify }},
    "categories": {{ entry.categories | jsonify }}
  }{% unless forloop.last %},{% endunless %}
{%- endfor %}
]
```

[Jekyll variables](https://jekyllrb.com/docs/variables/) · [Jekyll Liquid filters](https://jekyllrb.com/docs/liquid/filters/)

## Prebuild a large index

Run the Foxinsearch index builder after Hugo, Eleventy, Jekyll, or your own script writes the [JSON array of search records](#record-format). Deploy the generated index with your site and point Foxinsearch's `searchDataUrl` at that file. Use Foxinsearch 0.4 or later to load the output.

### Run the builder with Bun

Run the pinned package executable from your site’s project directory.

```sh
bun x --bun --package @staticcanvas/foxinsearch@0.4.0 foxinsearch-index public/search.json public/search-index.json
```

The `--bun` flag selects Bun as the runtime. If your project installs Foxinsearch directly or uses a local tarball, use `--no-install --package @staticcanvas/foxinsearch` to run the installed copy. [Bun package execution](https://bun.com/docs/pm/bunx)

From the Foxinsearch checkout, run the same CLI directly.

```sh
bun run index:build:bun public/search.json public/search-index.json
```

Node projects can run `npm exec -- foxinsearch-index public/search.json public/search-index.json` after installing Foxinsearch, or `npm run index:build -- public/search.json public/search-index.json` from the checkout.

### Add the builder to an existing site

Run the site build first so it generates its JSON records. Run the index builder second, then upload the output directory. Use your site's real output path, such as Hugo's `public/`, Eleventy's `_site/`, or a bundler's `dist/`.

If your site already has a generator that prints JSON to standard output, use `-` for the input path.

```sh
bun x --bun --no-install --package @staticcanvas/foxinsearch foxinsearch-index - public/search-index.json < search-records.json
```

Keep the source JSON and output paths separate. The builder creates missing output directories and replaces the output only after the input validates and a complete index has been written. Each record needs a `title` and `url`. Sections need an `id` and `title` so their results can link to a real heading.

### Build an index from your own data

Use the same builder API from a Bun script if your content comes from a CMS, an API, or a different JSON schema. Install Foxinsearch and `lunr` in your project. This example transforms a `pages.json` export with `name`, `slug`, and `summary` fields into Foxinsearch records.

```ts
// build-search.ts
import lunr from 'lunr';
import { prebuildFoxinSearchIndex } from '@staticcanvas/foxinsearch';

const pages: { name: string; slug: string; summary: string; published: boolean }[] =
  await Bun.file('pages.json').json();

const documents = pages.filter(page => page.published).map(page => ({
  title: page.name,
  url: '/guides/' + encodeURIComponent(page.slug) + '/',
  content: page.summary,
  excerpt: page.summary,
  categories: ['Guides'],
}));

const index = prebuildFoxinSearchIndex(documents, lunr);
await Bun.write('public/search-index.json', JSON.stringify(index));
```

Run `bun run build-search.ts` from the project root. A custom script lets you decide which content to index, how to derive URLs, and how to supply sections, tags and categories.

### Deploy the generated index

Serve the index with HTTP compression and regenerate it whenever the source records change. The payload contains searchable terms, so use content intended for publication.

Prebuilding moves Lunr's indexing work into your build and changes the download size. Broad terms, leading wildcards, and large fuzzy distances can still take longer because Lunr scores matching candidates before Foxinsearch applies its result limit. Benchmark against your site on target devices. Set `searchDebounce: 120` to wait briefly for typing to pause on larger sites.

Regenerate earlier prebuilt payloads to enable heading results. The builder stores compact display records with excerpts, so a body match outside the excerpt still opens its page or section. [Lunr's prebuilding guide](https://lunrjs.com/guides/index_prebuilding.html)
