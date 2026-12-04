# Changelog

## [0.4.1]

> 2026-12-05

<!-- rivet:changelog:start -->

### Changed

- Update semver to v0.4.1. ([a9c67aa](https://github.com/staticcanvas/foxinsearch/commit/a9c67aa8f29b4871323948846838934e49b4415a))

### Fixed

- Parse the npm publish heredoc correctly. ([9da5183](https://github.com/staticcanvas/foxinsearch/commit/9da5183b517f1a811a495fc66c2338eafa46ad10))

<!-- rivet:changelog:end -->

## [0.4.0]

> 2026-12-05

### Changed

- Include remaining examples and changelog updates. ([0b4cefc](https://github.com/staticcanvas/foxinsearch/commit/0b4cefcfd74699fb91268597cb193cca852ba2e5))
- Prepare Foxinsearch 0.4.0. ([ec3b4f5](https://github.com/staticcanvas/foxinsearch/commit/ec3b4f557c122a6d07a5cadc77f75067f8da2b23))

### Changed

- Prepare Foxinsearch 0.4.0. ([ec3b4f5](https://github.com/staticcanvas/foxinsearch/commit/ec3b4f557c122a6d07a5cadc77f75067f8da2b23))

## [0.4.0]

### Added

- Search headings by anchor and highlight the terms Lunr matched in titles and snippets.
- Add examples for browser and ESM setup, advanced Lunr queries, and static-site indexes.
- Add an optional TypeFlow title animation adapter.
- Add a command to prebuild large Lunr indexes and reduce work when collecting ranked results.
- Improve the standalone example and add searchable Hugo documentation.
- Expose TypeFlow title settings through the adapter and document the available animation styles.
- Index tags and categories from front matter and expose both filters in the docs search.
- Add JetBrains Mono and separate syntax colours for light and dark themes.
- Show configurable pins with optional icons when the search input is empty.
- Reveal docs search result titles with a TypeFlow word fade.
- Generate a searchable changelog with Rivet.
- Run the prebuilt index builder with Bun or Node, with file or stdin input and a guide for custom build scripts.
- Add a persistent light and dark theme switcher with a charcoal palette and muted orange accent.
- Highlight the current table of contents section and add smooth anchor scrolling and page transitions.
- Add opt-in styled search diagnostics via a Logcad adapter.
- Ship the CSS themes in the package and provide ZIP and tar.gz browser downloads.

### Changed

- Adopt GitHub Actions and standardize project scripts. ([6dc9f79](https://github.com/staticcanvas/foxinsearch/commit/6dc9f79d142936346a1d6e026ef86b173e5a9c91))
