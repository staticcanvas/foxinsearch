---
title: Search index
description: Define searchable records and generate search.json at build time.
weight: 20
keywords: [JSON, Hugo, Jekyll, Eleventy, content, collection]
---

## Record format

Serve a JSON array. Supply a title, a destination URL, and plain-text content. An excerpt is recommended. Tags, category and collection are optional metadata.

```json
[
  {
    "title": "Installation",
    "url": "./installation/",
    "content": "Learn how to install and configure Foxinsearch.",
    "excerpt": "Set up Foxinsearch.",
    "tags": ["setup"],
    "category": "Guides",
    "collection": "docs"
  }
]
```

Relative result links resolve against the page where the search runs. For search shared by multiple pages, emit URLs with your site’s deployment prefix, such as `/my-project/installation/`.

## Generate the index with Hugo

Configure the home page to emit JSON in addition to HTML.

```toml
[outputs]
  home = ['html', 'json']

[outputFormats.json]
  baseName = 'search'
```

Then add `layouts/home.json`.

```go-html-template
{{- $entries := slice -}}
{{- range site.RegularPages -}}
  {{- if not .Params.search_exclude -}}
    {{- $entries = $entries | append (dict
      "title" .Title "url" .RelPermalink "content" (htmlUnescape .Plain)
      "excerpt" .Description "tags" (.Params.tags | default slice)) -}}
  {{- end -}}
{{- end -}}
{{- $entries | jsonify -}}
```

This docs site uses that approach. In Jekyll or Eleventy, emit the same array from your collection of pages and JSON-encode each record. Exclude drafts, private pages, and pages marked `search_exclude: true` during generation. Foxinsearch 0.3.1 indexes the records it receives.

## Prebuild a large index

In the development build, you can generate the Lunr index during your site build. From a Foxinsearch checkout, run the index script with separate input and output paths.

```sh
npm run index:build -- public/search.json public/search-index.json
```

If you’ve installed a package build with the CLI, use `npm exec -- foxinsearch-index public/search.json public/search-index.json`. Set `searchDataUrl` to the deployed `search-index.json`. Foxinsearch loads the serialized index and its compact result records from a single response. The regular document array remains supported.

Serve the index with HTTP compression and regenerate it whenever the source JSON changes. Use an excerpt for each page so the results can show a useful summary. The prebuilt payload still contains searchable terms, so generate it only from content intended for publication.

Prebuilding trades a larger download for lower startup CPU. The practical size depends on unique terms, document lengths, device memory, and queries. Benchmark with your own index on target devices. Broad terms, leading wildcards, and large fuzzy distances can still take longer because Lunr evaluates all matching candidates before Foxinsearch applies its result limit. Set `searchDebounce: 120` to wait briefly for typing to pause on larger sites.
