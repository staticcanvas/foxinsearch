---
title: Lunr queries
description: Use field filters, wildcards, fuzzy matching, term presence, and boosts in Foxinsearch.
weight: 25
categories: [Guides]
tags: [stemming, wildcard, fuzzy, relevance, query, filters, boost]
---

## How matching works

Foxinsearch sends the query string to Lunr. The default English pipeline normalises terms, drops common stop words, and stems inflected forms. Ordinary terms are optional and at least one must match. Lunr ranks matching records by relevance, with extra weight for page titles and headings. See [Lunr’s core concepts](https://lunrjs.com/guides/core_concepts.html) and [query syntax guide](https://lunrjs.com/guides/searching.html).

## Try queries on this site

| Query | What it does |
| --- | --- |
| `title:lunr` | Finds page titles containing a form of “Lunr”. |
| `heading:animation` | Finds a heading and links directly to its section. |
| `prebuild*` | Matches indexed terms beginning with “prebuild”. |
| `indexx~1` | Allows one edit, such as the extra “x” in “indexx”. |
| `+lunr +index` | Requires both terms within one record. |
| `+index -hugo` | Requires “index” and excludes records matching “Hugo”. |
| `heading:install^5 index` | Gives the heading match more weight when ordering results. |
| `tags:install` | Searches indexed tag values. |

{{< try-search "heading:animation" >}}
{{< try-search "prebuild*" >}}
{{< try-search "indexx~1" >}}

Keep field names attached to the term with no space after the colon. Wildcards expand against indexed terms without applying query-time stemming. For example, `instal*` can match the indexed stem of “installing”. A leading wildcard such as `*index` or a high fuzzy distance can make a broad query expensive. See [Lunr’s wildcard guidance](https://lunrjs.com/guides/searching.html#wildcards).

## Combine queries with metadata filters

Use the second and third arguments of `search()` for case-insensitive substring filters. The filters apply to Lunr’s ranked results before Foxinsearch caps the display.

```js
search.search("content:install", "setup", "guides");
search.search("", "setup");
```

The first search requires a content match and filters by tag and category. The second lists matching tagged records without a full-text query. A heading inherits the page’s tags and category unless its section supplies its own values.

## Build a query in JavaScript

Use a Lunr Query callback when an application controls the fields or terms. With `lunr` imported and an initialized Foxinsearch instance, the callback below requires a heading match and adds an optional content term.

```js
const results = search.search(query => {
  query.term("install", {
    fields: ["heading"],
    presence: lunr.Query.presence.REQUIRED,
  });
  query.term("browser", { fields: ["content"], boost: 2 });
});
```

Foxinsearch renders those results and returns the displayed records. See [Lunr’s Query API](https://lunrjs.com/docs/lunr.Query.html) for the clause options.
