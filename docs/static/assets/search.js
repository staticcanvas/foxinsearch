import { FoxinSearch, createFoxinAnimationTypeflow } from './foxinsearch.js';
import TypeFlow from './typeflow.js';

const palette = document.querySelector('.foxin-palette');
const input = palette.querySelector('#foxin-input');
const results = palette.querySelector('#foxin-results');
const filters = palette.querySelector('.palette-filters');
const tag = palette.querySelector('#foxin-tag');
const category = palette.querySelector('#foxin-category');
const status = palette.querySelector('.palette-status');
const keys = palette.querySelector('.palette-keys');
const retry = palette.querySelector('.palette-retry');
const triggers = document.querySelectorAll('[data-search-trigger]');

function appendHighlights(element, text, ranges) {
  let cursor = 0;
  for (const [start, end] of ranges) {
    const mark = document.createElement('mark');
    mark.textContent = text.slice(start, end);
    element.append(text.slice(cursor, start), mark);
    cursor = end;
  }
  element.append(text.slice(cursor));
}

const icons = {
  'book-open': new URL('./icons/book-open.svg', import.meta.url),
  terminal: new URL('./icons/terminal.svg', import.meta.url),
  history: new URL('./icons/history.svg', import.meta.url),
};

function renderIcon(name) {
  if (!Object.hasOwn(icons, name)) return null;

  const icon = document.createElement('img');
  icon.src = icons[name];
  icon.alt = '';
  icon.width = 18;
  icon.height = 18;
  return icon;
}

function populateFilter(select, field) {
  const values = new Map();
  for (const record of search.searchData) {
    const metadata = field(record);
    for (const value of Array.isArray(metadata) ? metadata : [metadata]) {
      if (typeof value === 'string' && value) values.set(value.toLowerCase(), value);
    }
  }

  for (const value of [...values.values()].sort((a, b) => a.localeCompare(b))) {
    select.add(new Option(value, value));
  }
}

function searchInput() {
  search.search(input.value.trim(), tag.value, category.value, { exactFilters: true });
}

class DocsSearch extends FoxinSearch {
  // The dialog owns input events and renders the library's ranked results.
  _setupEventListeners() {}

  _clearResults() {
    super._clearResults();
    keys.hidden = true;
  }

  _showPlaceholder() {
    status.textContent = 'Enter at least two characters.';
  }

  _showNoResults() {
    status.textContent = 'No results found.';
  }

  _showError(message) {
    status.textContent = message;
  }

  _displayResults(matches) {
    if (matches.length === 0) {
      this._showNoResults();
      return;
    }

    const list = document.createElement('ul');
    for (const match of matches) {
      const { title, titleRanges, excerpt, excerptRanges } = this.getResultPreview(match);
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = match.url;
      const icon = this.createResultIcon(match.icon);
      if (icon) link.append(icon);
      const titleText = document.createElement('span');
      titleText.className = 'foxin-result-title-text';
      appendHighlights(titleText, title, titleRanges);
      link.append(titleText);
      if (match.heading) {
        link.setAttribute('aria-label', `${title} · ${match.title}`);
        const page = document.createElement('span');
        page.className = 'palette-page';
        page.textContent = match.title;
        link.append(page);
      }
      if (excerpt) {
        const description = document.createElement('span');
        description.className = 'palette-excerpt';
        appendHighlights(description, excerpt, excerptRanges);
        link.append(description);
      }
      row.append(link);
      list.append(row);
    }
    results.append(list);
    keys.hidden = false;
    if (matches[0].pinned) {
      status.textContent = 'Pinned pages';
    } else {
      status.textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`;
      this._animateTitles();
    }
  }
}

const search = new DocsSearch({
  searchElement: input,
  outputElement: results,
  searchDataUrl: palette.dataset.index,
  pins: JSON.parse(palette.dataset.pins),
  renderIcon,
  animation: createFoxinAnimationTypeflow(TypeFlow, {
    typeStyle: 'word-fade',
    wordFadeDuration: 160,
    wordStagger: 28,
    ariaLive: 'off',
  }),
  animationLimit: 3,
});

let opener;

async function loadIndex() {
  if (search.isInitialized || search.isLoading) return;

  status.textContent = 'Loading search…';
  retry.hidden = true;
  try {
    await search.init();
    if (search.isInitialized) {
      populateFilter(tag, record => record.tags);
      populateFilter(category, record => record.categories ?? record.category);
      filters.hidden = false;
    }
  } catch {
    status.textContent = 'Could not initialize search.';
  }
  retry.hidden = search.isInitialized;
}

function openSearch(trigger, query) {
  if (palette.open) return;
  opener = trigger;
  palette.showModal();
  if (query !== undefined) {
    input.value = query;
    tag.value = '';
    category.value = '';
    if (search.isInitialized) searchInput();
  }
  input.focus();
  void loadIndex();
}

const apple = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform ?? navigator.platform);
for (const shortcut of document.querySelectorAll('[data-search-shortcut]')) {
  shortcut.textContent = apple ? '⌘ K' : 'Ctrl K';
}
for (const trigger of triggers) {
  trigger.hidden = false;
  trigger.addEventListener('click', () => openSearch(trigger, trigger.dataset.searchQuery));
}

retry.addEventListener('click', () => {
  input.focus();
  void loadIndex();
});

input.addEventListener('input', event => {
  if (search.isInitialized && !event.isComposing) {
    searchInput();
  }
});

tag.addEventListener('change', searchInput);
category.addEventListener('change', searchInput);

palette.addEventListener('keydown', event => {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    palette.close();
    return;
  }

  const links = [...results.querySelectorAll('a')];
  const focused = links.indexOf(event.target);
  if (event.target === input && event.key === 'Enter' && links.length) {
    event.preventDefault();
    links[0].click();
  } else if (event.key === 'ArrowDown' && (event.target === input || focused >= 0) && links[focused + 1]) {
    event.preventDefault();
    links[focused + 1].focus();
  } else if (event.key === 'ArrowUp' && focused >= 0) {
    event.preventDefault();
    (links[focused - 1] ?? input).focus();
  }
});

document.addEventListener('keydown', event => {
  if (!event.isComposing && (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch(document.activeElement);
  }
});

palette.addEventListener('click', event => {
  if (event.target === palette) palette.close();
});

results.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  if (link.pathname === location.pathname && link.search === location.search && link.hash) {
    palette.close();
  }
});

palette.addEventListener('close', () => {
  if (!palette.open) {
    search._stopTitleAnimations();
    opener?.focus({ preventScroll: true });
  }
});
