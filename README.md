# Foxin Search

> Lightweight client-side search engine for static sites using Lunr.js. Perfect for Jekyll, Hugo, and other static site generators.

[![GitLab Tag](https://img.shields.io/gitlab/v/tag/staticcanvas/foxinsearch?logo=gitlab)](https://gitlab.com/staticcanvas/foxinsearch/-/tags)
[![GitLab Release](https://img.shields.io/gitlab/v/release/staticcanvas/foxinsearch?logo=gitlab)](https://gitlab.com/staticcanvas/foxinsearch/-/releases)
[![npm version](https://img.shields.io/npm/v/foxin-search.svg?logo=npm)](https://www.npmjs.com/package/foxin-search)
[![GitLab CI](https://img.shields.io/gitlab/pipeline-status/staticcanvas/foxinsearch?branch=main&logo=gitlab)](https://gitlab.com/staticcanvas/foxinsearch/-/pipelines)

---

## 📋 Table of Contents

- [Features](#-features)
- [Installation](#-installation)
- [Quick Start](#-quick-start)
- [Usage](#-usage)
- [Configuration](#-configuration)
- [API Reference](#-api-reference)
- [JSON Data Format](#-json-data-format)
- [Examples](#-examples)
- [License](#-license)

---

## ✨ Features

### 🔍 Search Functionality

- Uses **Lunr.js** for full-text search
- Filters by tag and category
- Real-time search as you type
- Configurable minimum search length
- Score-based ranking for relevant results

### 📊 Index Management

- Displays index count in search input placeholder
- Loads search data from JSON file
- Builds search index on initialization
- Efficient client-side indexing

### 🎯 Result Display

- Highlights search terms in results
- Shows title, excerpt, category, and tags
- Configurable maximum results
- Clean, customizable output

### 🔧 Debug Logging

- Comprehensive console.log statements throughout
- Tracks initialization, search operations, and results
- Easy debugging and development

---

## 📦 Installation

### npm

```bash
npm install foxin-search
```

### CDN

```html
<script src="https://unpkg.com/foxin-search/dist/@1.0.0/dist/foxin.min.js"></script>
```

### Jjsdelivr: ***UMD Build***
```html
<!-- UMD Build -->
<script src="https://cdn.jsdelivr.net/npm/foxin-search@1.0.0/dist/foxin.min.js"></script>
```

### Jjsdelivr
```html
<!-- ESM Build -->
<script type="module">
  import Foxin from 'https://cdn.jsdelivr.net/npm/foxin-search@1.0.0/dist/foxin.esm.js';
</script>
```

### Manual

Download the latest release from [GitLab Releases](https://gitlab.com/staticcanvas/foxinsearch/-/releases) and include `dist/foxin.min.js` in your project.

---

## 🚀 Quick Start

1. **Include the library:**

```html
<script src="path/to/foxin.min.js"></script>
```

2. **Create your HTML structure:**

```html
<input type="text" id="search-input" placeholder="Search...">
<div id="search-loader" style="display: none;">Loading...</div>
<div id="search-results"></div>
```

3. **Initialize Foxin:**

```js
const search = new Foxin({
    searchDataUrl: '/search-data.json',
    minSearchLength: 2,
    maxResults: 20
});

await search.init(
    '#search-input',
    '',              // initial search term
    '',              // filter by tag
    '',              // filter by category
    '#search-results',
    '#search-loader'
);
```

---

## 📖 Usage

### Basic Example

```js
// Initialize
const search = new Foxin({
    searchDataUrl: '/search-data.json',
    minSearchLength: 2,
    maxResults: 20
});

// Set up search
await search.init(
    '#search-input',     // search input element
    'javascript',        // initial search term
    'tutorial',          // filter by tag
    'programming',       // filter by category  
    '#search-results',   // results output element
    '#search-loader'     // loading indicator element
);
```

### Advanced Example

```js
const search = new Foxin({
    searchDataUrl: '/api/search.json',
    minSearchLength: 3,
    maxResults: 50,
    highlightTag: 'mark'  // Use <strong> instead of <mark>
});

// Initialize with filters
await search.init(
    '#search-input',
    'react',
    'tutorial',
    'frontend',
    '#results',
    '#loader'
);

// Perform manual search
search.search('javascript', 'beginner', 'programming');

// Clear search
search.clear();
```

---

## ⚙️ Configuration

### Constructor Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `searchDataUrl` | `string` | `'/search-data.json'` | URL to the JSON file containing search data |
| `minSearchLength` | `number` | `2` | Minimum characters required before searching |
| `maxResults` | `number` | `10` | Maximum number of results to display |
| `highlightTag` | `string` | `'mark'` | HTML tag to use for highlighting search terms |

### Init Parameters

```js
await search.init(
    searchElement,    // HTMLElement or selector string
    searchTerm,       // string - initial search term
    tag,             // string - filter by tag
    category,        // string - filter by category
    outputElement,   // HTMLElement or selector string
    loaderElement    // HTMLElement or selector string (optional)
);
```

---

## 📚 API Reference

### Methods

#### `init(searchElement, searchTerm, tag, category, outputElement, loaderElement)`

Initializes the search functionality and sets up event listeners.

**Parameters:**
- `searchElement` - Search input element or selector
- `searchTerm` - Initial search term (optional)
- `tag` - Filter by tag (optional)
- `category` - Filter by category (optional)
- `outputElement` - Results container element or selector
- `loaderElement` - Loading indicator element or selector (optional)

**Returns:** `Promise<void>`

#### `search(term, tag, category)`

Performs a manual search operation.

**Parameters:**
- `term` - Search term
- `tag` - Filter by tag (optional)
- `category` - Filter by category (optional)

**Returns:** `Array` - Search results

#### `clear()`

Clears the current search and results.

**Returns:** `void`

#### `getIndexCount()`

Returns the number of items in the search index.

**Returns:** `number`

---

## 📄 JSON Data Format

Your search data JSON file should follow this format:

```json
[
  {npm
    "title": "How to Use JavaScript",
    "content": "Full content text for indexing...",
    "excerpt": "Brief description of the content...",
    "url": "/posts/javascript-guide/",
    "category": "programming",
    "tags": ["javascript", "tutorial", "beginner"]
  },
  {
    "title": "Advanced React Patterns",
    "content": "Complete article content...",
    "excerpt": "Learn advanced React patterns...",
    "url": "/posts/react-patterns/",
    "category": "frontend",
    "tags": ["react", "javascript", "advanced"]
  }
]
```

### Required Fields

- `title` - The title of the content
- `content` - Full text content (used for search indexing)
- `url` - Link to the content
- `excerpt` - Short description (displayed in results)

### Optional Fields

- `category` - Content category for filtering
- `tags` - Array of tags for filtering

---

## 💡 Examples

### Jekyll Integration

Create a `search.json` file in your Jekyll site:

```go
---
layout: none
permalink: /search.json
---

{%- comment -%}
This template generates a JSON array of all indexable site content:
- Posts
- Pages
- All custom collections defined in _config.yml
Items can be excluded by setting `search_exclude: true` in front matter.
{%- endcomment -%}

{%- assign collections = site.collections | map: "label" -%}
{%- assign documents = site.posts | where_exp: "item", "item.search_exclude != true" -%}

{%- comment -%}
Iterate through all collections dynamically (excluding 'posts' and 'data')
and merge their documents into a single array.
{%- endcomment -%}
{%- for collection in collections -%}
  {%- assign coll = site[collection] -%}
  {%- if coll and collection != "posts" and collection != "data" -%}
    {%- assign valid_items = coll | where_exp: "item", "item.search_exclude != true" -%}
    {%- assign documents = documents | concat: valid_items -%}
  {%- endif -%}
{%- endfor -%}

{%- comment -%}
Add HTML pages as well, excluding the search file itself and excluded pages.
{%- endcomment -%}
{%- assign html_pages = site.html_pages | where_exp: "item", "item.search_exclude != true and item.url != '/search.json'" -%}
{%- assign documents = documents | concat: html_pages -%}

[
{%- for item in documents -%}
  {
    "title": {{ item.title | default: item.name | jsonify }},
    "url": {{ item.url | relative_url | jsonify }},
    "collection": {{ item.collection | default: "pages" | jsonify }},
    "content": {{ item.content | strip_html | strip_newlines | replace: '\n', ' ' | normalize_whitespace | jsonify }},
    "tags": {{ item.tags | default: empty | jsonify }},
    "categories": {{ item.categories | default: empty | jsonify }}
  }{% unless forloop.last %},{% endunless %}
{%- endfor -%}
]

```

### Hugo Integration

Create a `search.json` template:

```go
{{- $pages := where .Site.RegularPages "Type" "in" .Site.Params.mainSections -}}
{{- $list := slice -}}
{{- range $pages -}}
  {{- $list = $list | append (dict
    "title" .Title
    "content" .Plain
    "excerpt" .Summary
    "url" .Permalink
    "category" .Section
    "tags" .Params.tags
  ) -}}
{{- end -}}
{{- $list | jsonify -}}
```

# TODO
 - Add Lunr * search filter for more results https://lunrjs.com/guides/searching.html#scoring
 - Add Function search to split search content into multiple fields searchterm, tag, category

---

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Merge Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Merge Request

---

## 🔗 Links

- [GitLab Repository](https://gitlab.com/staticcanvas/foxinsearch)
- [Issue Tracker](https://gitlab.com/staticcanvas/foxinsearch/-/issues)
- [npm Package](https://www.npmjs.com/package/foxin-search)

---

**Made with ❤️ for static site generators**
