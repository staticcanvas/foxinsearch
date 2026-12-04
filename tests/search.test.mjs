import assert from 'node:assert/strict';
import test from 'node:test';
import lunr from 'lunr';
import { FoxinSearch, createFoxinAnimationTypeflow, createFoxinLoggerLogcad, prebuildFoxinSearchIndex } from '../src/foxinsearch.js';

const documents = [
  {
    title: 'Search setup',
    url: '/manual/setup/',
    content: 'Configure your site.',
    category: 'Guides',
    tags: ['Setup'],
    sections: [
      {
        id: 'install-lunr',
        title: 'Installing Lunr',
        content: 'The browser stemmer is built in.',
        excerpt: 'The browser stemmer is built in.'
      },
      {
        id: 'run-search',
        title: 'Run search',
        excerpt: 'Search the docs.',
        content: 'Search the docs.'
      }
    ]
  },
  { title: 'Plain pages', url: '/manual/plain/', content: 'An existing flat search record.' }
];

async function load(t, payload, options = {}) {
  class TestSearch extends FoxinSearch {
    _setupEventListeners() {}
    _clearResults() {}
    _showPlaceholder() {}
    _displayResults() {}
    _showError(message) { assert.fail(message); }
  }
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => payload }));
  const search = new TestSearch({
    searchElement: { value: '', setAttribute() {} },
    outputElement: { style: {} },
    loaderElement: null,
    lunr,
    ...options
  });
  await search.init();
  return search;
}

function marked(text, ranges) {
  return ranges.map(([start, end]) => text.slice(start, end));
}

for (const [mode, payload] of [
  ['raw JSON', documents],
  ['prebuilt JSON', JSON.parse(JSON.stringify(prebuildFoxinSearchIndex(documents, lunr)))]
]) {
  test(`searches and highlights headings with ${mode}`, async t => {
    const search = await load(t, payload);
    assert.equal(search.indexCount, 4);
    assert.equal(search.search('title:setup').length, 1);
    assert.equal(search.search('title:plain')[0].url, '/manual/plain/');
    for (const query of ['heading:install', 'heading:instal*', 'heading:instl~1']) {
      const [result] = search.search(query, 'setup', 'GUIDE');
      assert.equal(result.url, '/manual/setup/#install-lunr', query);
      assert.equal(result.title, 'Search setup');
      const preview = search.getResultPreview(result);
      assert.deepEqual(marked(preview.title, preview.titleRanges), ['Installing']);
    }
    const results = search.search(query => query.term('lunr', { fields: ['heading'] }));
    assert.equal(results[0].url, '/manual/setup/#install-lunr');
    const bodyMatch = search.getResultPreview(search.search('stemmer')[0]);
    assert.deepEqual(marked(bodyMatch.excerpt, bodyMatch.excerptRanges), ['stemmer']);
  });
}

test('shows an escaped snippet around a late body match', async t => {
  const search = await load(t, [{
    title: '<strong>Search</strong>',
    url: '/one/',
    excerpt: 'Short summary',
    content: 'Unrelated text. '.repeat(25) + 'Search includes calibration.'
  }]);
  const preview = search.getResultPreview(search.search('calibration')[0]);
  assert.match(preview.excerpt, /^…/);
  assert.deepEqual(marked(preview.excerpt, preview.excerptRanges), ['calibration']);
  assert.equal(search._highlightText('<b>calibration!</b>', [[3, 14]]), '&lt;b&gt;<mark>calibration</mark>!&lt;/b&gt;');
});

test('loads a prebuilt page index created before heading support', async t => {
  const index = lunr(function () {
    this.ref('id');
    this.field('title');
    this.add({ id: '0', title: 'Existing documentation' });
  });
  const search = await load(t, {
    version: 1,
    documents: [{ title: 'Existing documentation', url: '/existing/' }],
    index: index.toJSON()
  });
  const preview = search.getResultPreview(search.search('title:document')[0]);
  assert.deepEqual(marked(preview.title, preview.titleRanges), ['documentation']);
});

const metadataDocuments = [{
  title: 'Installation',
  url: '/installation/',
  tags: ['Setup', 'Search'],
  categories: ['Guides', 'Reference'],
  sections: [
    { id: 'install-lunr', title: 'Install Lunr' },
    { id: 'legacy', title: 'Legacy installation', tags: ['Legacy'], category: 'Archive' },
  ]
}];

for (const [mode, payload] of [
  ['raw JSON', metadataDocuments],
  ['prebuilt JSON', JSON.parse(JSON.stringify(prebuildFoxinSearchIndex(metadataDocuments, lunr)))]
]) {
  test(`filters front matter and inherited section metadata with ${mode}`, async t => {
    const search = await load(t, payload);
    const exact = { exactFilters: true };
    const urls = results => results.map(result => result.url);
    assert.deepEqual(urls(search.search('', 'SETUP', 'reference', exact)),
      ['/installation/', '/installation/#install-lunr']);
    assert.deepEqual(urls(search.search('heading:legacy', 'legacy', 'Archive', exact)),
      ['/installation/#legacy']);
    assert.deepEqual(search.search('heading:legacy', '', 'Reference', exact), []);
    assert.deepEqual(search.search('', 'set', 'guides', exact), []);
    assert.equal(search.search('', 'set', 'guide').length, 2);
    assert.equal(search.search('+heading:lunr +category:reference').length, 1);
  });
}

test('uses ordered pins only for blank unfiltered searches', async t => {
  const pins = [
    { title: 'Examples', url: '/examples/', icon: 'terminal' },
    { title: 'Changelog', url: '/changes/' },
  ];
  const search = await load(t, metadataDocuments, { pins, maxResults: 1 });
  const [pin] = search.search('   ');
  assert.deepEqual(pin, { ...pins[0], pinned: true, score: 0 });
  assert.equal(search.search('').length, 1);
  assert.deepEqual(search.search('i'), []);
  assert.equal(search.search('', 'setup')[0].url, '/installation/');
  assert.equal(search.search('title:installation')[0].pinned, undefined);
  assert.equal(pins[0].pinned, undefined);
});

test('forwards TypeFlow settings and restores highlighted nodes when stopped or completed', async () => {
  const mark = { textContent: 'Lunr' };
  const title = {
    childNodes: [mark],
    textContent: 'Lunr',
    replaceChildren(...nodes) { this.childNodes = nodes; },
  };
  const reveal = { typeStyle: 'word-fade', wordStagger: 25, cursor: '|', wordFadeDuration: 120 };
  let finish;
  let stopped = false;
  const animation = createFoxinAnimationTypeflow({
    type(target, text, options) {
      assert.equal(text, 'Lunr');
      assert.deepEqual(options, {
        speed: 2, cursorBlink: false, ...reveal,
        mode: 'replace', html: false, respectReducedMotion: true,
      });
      target.replaceChildren({ textContent: 'revealing' });
      return {
        stop() { stopped = true; },
        promise: new Promise(resolve => { finish = resolve; }),
      };
    }
  }, reveal);
  animation.animateTitle(title)();
  assert.equal(stopped, true);
  assert.equal(title.childNodes[0], mark);
  animation.animateTitle(title);
  finish();
  await Promise.resolve();
  assert.equal(title.childNodes[0], mark);
});

test('reports formatted index and search diagnostics without logging query text', async t => {
  const entries = [];
  const logger = createFoxinLoggerLogcad({
    default: { logd: (...entry) => entries.push(entry) },
  }, { label: 'Docs search', trace: true });
  const search = await load(t, documents, { logger });
  search.search('heading:install', 'setup', 'guides');

  const [index, results] = entries.slice(1);
  assert.equal(index[0].name, 'Docs search');
  assert.equal(index[0].persistHistory, false);
  assert.equal(index[1], 'index');
  assert.equal(index[3].format, 'documents');
  assert.equal(index[3].records, 4);
  assert.equal(index[4], true);
  assert.equal(results[1], 'search');
  assert.deepEqual({ ...results[3], durationMs: 0 }, {
    mode: 'text', tagFilter: true, categoryFilter: true, candidates: 1, results: 1, durationMs: 0,
  });
  assert.doesNotMatch(JSON.stringify(entries), /heading:install/);
});

test('search continues when an optional logger throws', async t => {
  const search = await load(t, documents, {
    logger() { throw new Error('Logger unavailable'); },
  });
  assert.equal(search.search('heading:install')[0].url, '/manual/setup/#install-lunr');
});
