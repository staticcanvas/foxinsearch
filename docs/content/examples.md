---
title: Examples
description: Try a heading search and find copyable examples for browser scripts, ESM, static generators, and prebuilt indexes.
weight: 40
categories: [Examples]
tags: [demo, examples, CDN, npm, TypeFlow, CSS, prebuilt, Hugo]
---

## Search a heading

The docs palette runs Foxinsearch against this site’s generated index. Try the query below, then open the result to jump to that section. The result highlights the words Lunr matched.

{{< try-search "heading:constructor" >}}

## Run the standalone example

From the Foxinsearch checkout, run the following commands and open the URL printed by the example server.

```sh
npm ci
npm run serve:example
```

Try `install` or `index`. The demo uses local copies of both browser scripts and a sample index with working links. The markup is in `example/index.html`. See [browser setup]({{< relref "getting-started#use-script-tags" >}}) for a copyable version.

## Choose an integration

- [Use script tags]({{< relref "getting-started#use-script-tags" >}}) for a copyable search page and sample JSON file.
- [Use a browser bundler]({{< relref "getting-started#use-a-browser-bundler" >}}) to install from npm and import Foxinsearch as an ES module.
- [Index headings]({{< relref "index-format#index-headings" >}}) to link results directly to sections.
- Generate search records with [Hugo]({{< relref "index-format#generate-the-index-with-hugo" >}}) or [Eleventy and Jekyll]({{< relref "index-format#generate-records-with-eleventy-or-jekyll" >}}).
- [Prebuild a large index]({{< relref "index-format#prebuild-a-large-index" >}}) to move indexing into your site build.
- [Try Lunr queries]({{< relref "queries" >}}), including fielded, fuzzy, wildcard, and programmatic searches.
- Add [pinned pages and icons]({{< relref "pins" >}}) for an empty search.
- Try a [TypeFlow reveal]({{< relref "animation" >}}) on result titles.
- Use the [API reference]({{< relref "api" >}}) to configure the library or render custom results.

## Style the search

Style the input and the results container with your own CSS. The default renderer uses `.foxin-result-title` for titles, `.foxin-result-page` for a section’s parent page, and `.foxin-result-excerpt` for snippets. Use `mark` inside results to change the highlight colours.

```css
#foxin-results mark {
  background: #ffba72;
  color: #21160d;
  border-radius: 0.2em;
}
```

The repository also has [sample stylesheets](https://github.com/staticcanvas/foxinsearch/tree/main/themes/css). Copy a theme into your site and link it from the search page.
