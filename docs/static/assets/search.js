import { FoxinSearch } from './foxinsearch.js';

const palette = document.querySelector('.foxin-palette');
const input = palette.querySelector('#foxin-input');
const results = palette.querySelector('#foxin-results');
const status = palette.querySelector('.palette-status');
const keys = palette.querySelector('.palette-keys');
const retry = palette.querySelector('.palette-retry');
const triggers = document.querySelectorAll('[data-search-trigger]');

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
    for (const { url, title, excerpt } of matches) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const description = document.createElement('span');
      link.href = url;
      link.textContent = title;
      description.textContent = excerpt;
      link.append(description);
      row.append(link);
      list.append(row);
    }
    results.append(list);
    keys.hidden = false;
    status.textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`;
  }
}

const search = new DocsSearch({
  searchElement: input,
  outputElement: results,
  searchDataUrl: palette.dataset.index,
});

let opener;

async function loadIndex() {
  if (search.isInitialized || search.isLoading) return;

  status.textContent = 'Loading search…';
  retry.hidden = true;
  try {
    await search.init();
  } catch {
    status.textContent = 'Could not initialize search.';
  }
  retry.hidden = search.isInitialized;
}

function openSearch(trigger) {
  if (palette.open) return;
  opener = trigger;
  palette.showModal();
  input.focus();
  void loadIndex();
}

const apple = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform ?? navigator.platform);
for (const shortcut of document.querySelectorAll('[data-search-shortcut]')) {
  shortcut.textContent = apple ? '⌘ K' : 'Ctrl K';
}
for (const trigger of triggers) {
  trigger.hidden = false;
  trigger.addEventListener('click', () => openSearch(trigger));
}

retry.addEventListener('click', () => {
  input.focus();
  void loadIndex();
});

input.addEventListener('input', event => {
  if (search.isInitialized && !event.isComposing) {
    search.search(input.value.trim());
  }
});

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

palette.addEventListener('close', () => {
  if (!palette.open) opener?.focus();
});
