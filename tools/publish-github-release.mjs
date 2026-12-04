import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const { GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_REF_NAME, GITHUB_API_URL = 'https://api.github.com' } = process.env;
assert(GITHUB_TOKEN && GITHUB_REPOSITORY && GITHUB_REF_NAME, 'GitHub release context is required');
const api = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}`;
const stage = resolve('release-assets');
const { version } = JSON.parse(readFileSync('dist/foxinsearch/package.json', 'utf8'));
const prerelease = version.split('+')[0].includes('-');
const names = readdirSync(stage).filter(name => name !== 'release-body.md').sort();
const headers = {
  Authorization: `Bearer ${GITHUB_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...headers, ...options.headers },
  });
  if (!response.ok) {
    throw new Error(`GitHub ${options.method ?? 'GET'} ${new URL(url).pathname} failed (${response.status}): ${await response.text()}`);
  }
  return response;
}

async function* pages(path) {
  for (let page = 1; ; page++) {
    const items = await (await request(`${api}/${path}?per_page=100&page=${page}`)).json();
    yield* items;
    if (items.length < 100) return;
  }
}

async function json(path, method, body) {
  return (await request(`${api}/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })).json();
}

let release;
for await (const candidate of pages('releases')) {
  if (candidate.tag_name === GITHUB_REF_NAME) {
    release = candidate;
    break;
  }
}
if (!release) {
  release = await json('releases', 'POST', {
    tag_name: GITHUB_REF_NAME,
    target_commitish: process.env.GITHUB_SHA,
    name: `Foxinsearch ${version}`,
    body: readFileSync(resolve(stage, 'release-body.md'), 'utf8'),
    draft: true,
    prerelease,
  });
}

const assets = new Map();
for await (const asset of pages(`releases/${release.id}/assets`)) {
  assets.set(asset.name, asset);
}
assert(names.includes('SHA256SUMS'), 'Release artifact is missing SHA256SUMS');
const digest = bytes => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;

for (const name of names) {
  const bytes = readFileSync(resolve(stage, name));
  const expected = digest(bytes);
  let asset = assets.get(name);
  if (asset?.state === 'starter') {
    await request(`${api}/releases/assets/${asset.id}`, { method: 'DELETE' });
    asset = undefined;
  }
  if (!asset) {
    const url = new URL(release.upload_url.split('{')[0]);
    url.searchParams.set('name', name);
    asset = await (await request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: bytes,
    })).json();
  }

  assert.equal(asset.state, 'uploaded', `Incomplete upload: ${name}`);
  assert.equal(asset.size, bytes.length, `Asset size mismatch: ${name}`);
  const actual = asset.digest ?? digest(Buffer.from(await (await request(
    `${api}/releases/assets/${asset.id}`, { headers: { Accept: 'application/octet-stream' } },
  )).arrayBuffer()));
  assert.equal(actual, expected, `Checksum mismatch for ${name}; existing assets were preserved`);
}

if (release.draft) {
  release = await json(`releases/${release.id}`, 'PATCH', {
    draft: false,
    make_latest: prerelease ? 'false' : 'legacy',
  });
}
console.log(release.html_url);
