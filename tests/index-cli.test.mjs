import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import lunr from 'lunr';

const cli = fileURLToPath(new URL('../tools/build-search-index.mjs', import.meta.url));
const records = [{
  title: 'Getting started',
  url: '/guides/',
  tags: ['Setup'],
  categories: ['Guides'],
  sections: [{ id: 'setup', title: 'Configure Lunr' }],
}];

function run(args, input) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', input });
}

async function fixture(t) {
  const path = await mkdtemp(join(tmpdir(), 'foxin-cli-test-'));
  t.after(() => rm(path, { recursive: true, force: true }));
  return path;
}

test('CLI builds a prebuilt index from a file or stdin and creates output directories', async t => {
  const dir = await fixture(t);
  const source = join(dir, 'documents.json');
  const fileOutput = join(dir, 'site', 'index.json');
  const pipedOutput = join(dir, 'piped', 'index.json');
  const json = JSON.stringify(records);
  await writeFile(source, '\uFEFF' + json);

  for (const [args, input] of [[[source, fileOutput]], [['-', pipedOutput], json]]) {
    const result = run(args, input);
    assert.equal(result.status, 0, result.stderr);
  }
  const file = await readFile(fileOutput, 'utf8');
  assert.equal(file, await readFile(pipedOutput, 'utf8'));
  const payload = JSON.parse(file);
  const [result] = lunr.Index.load(payload.index).search('+heading:lunr +category:guides');
  assert.equal(payload.documents[result.ref].url, '/guides/#setup');
});

test('CLI preserves the existing index on bad input and refuses a source overwrite', async t => {
  const dir = await fixture(t);
  const source = join(dir, 'documents.json');
  const output = join(dir, 'index.json');
  const invalidRecords = JSON.stringify([{ title: 'Missing URL' }]);
  await writeFile(source, invalidRecords);
  await writeFile(output, 'previous index');

  const invalid = run([source, output]);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Document 1 requires a non-empty "url"/);
  assert.equal(await readFile(output, 'utf8'), 'previous index');

  const samePath = run([source, source]);
  assert.equal(samePath.status, 1);
  assert.match(samePath.stderr, /different file/);
  assert.equal(await readFile(source, 'utf8'), invalidRecords);

  const outputDirectory = join(dir, 'directory-as-file');
  await mkdir(outputDirectory);
  const writeFailure = run(['-', outputDirectory], JSON.stringify(records));
  assert.equal(writeFailure.status, 1);
  assert.equal((await readdir(dir)).some(name => name.startsWith('.foxinsearch-')), false);
});
