import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { renderReleaseNotes } from '../tools/release-notes.mjs';

test('release notes preserve curated Markdown and include structured commit notes', () => {
  const hash = '1234567890123456789012345678901234567890';
  const repository = 'https://github.com/staticcanvas/foxinsearch';
  const notes = renderReleaseNotes([{
    hash,
    message: 'feat: Add indexing\n\n### Feature Additions\n- Build the index offline\n\n## Unrelated\nIgnore this.\n\nBreaking Changes:\n- Regenerate the index',
  }], '### Added\n\n- Document Bun support', repository);

  assert.match(notes, /Document Bun support/);
  assert.match(notes, /### Feature Additions/);
  assert.match(notes, /### Breaking Changes/);
  assert.match(notes, /Build the index offline/);
  assert.match(notes, /Regenerate the index/);
  assert(!notes.includes('Ignore this'));
  assert(notes.includes(`${repository}/commit/${hash}`));
  assert.equal(renderReleaseNotes([], 'Local release notes', repository), 'Local release notes');
});

test('the GitHub release resumes after an upload failure and verifies existing assets on rerun', async t => {
  const fixture = await mkdtemp(join(tmpdir(), 'foxin-release-'));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  await mkdir(join(fixture, 'dist', 'foxinsearch'), { recursive: true });
  await mkdir(join(fixture, 'release-assets'));
  await writeFile(join(fixture, 'dist/foxinsearch/package.json'), '{"version":"0.4.0"}');
  for (const [name, content] of Object.entries({
    'SHA256SUMS': 'fixture checksums',
    'bundle.zip': 'fixture bundle',
    'release-body.md': '# Release fixture',
  })) {
    await writeFile(join(fixture, 'release-assets', name), content);
  }

  let release;
  let creations = 0;
  let published = 0;
  let failUpload = true;
  const uploads = [];
  const assets = [];
  const prefix = '/repos/staticcanvas/foxinsearch/releases';
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, base);
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    const reply = (value, status = 200) => {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(value));
    };

    if (url.pathname === prefix && request.method === 'GET') {
      reply(release ? [release] : []);
    } else if (url.pathname === prefix && request.method === 'POST') {
      creations++;
      release = {
        ...JSON.parse(body),
        id: 1,
        upload_url: `${base}/upload{?name,label}`,
        html_url: `${base}/release`,
      };
      reply(release, 201);
    } else if (url.pathname === `${prefix}/1/assets`) {
      reply(assets);
    } else if (url.pathname === '/upload') {
      const name = url.searchParams.get('name');
      uploads.push(name);
      if (name === 'bundle.zip' && failUpload) {
        failUpload = false;
        reply({ message: 'Fixture upload interrupted' }, 502);
        return;
      }
      const asset = {
        id: assets.length + 1,
        name,
        state: 'uploaded',
        size: body.length,
        digest: `sha256:${createHash('sha256').update(body).digest('hex')}`,
      };
      assets.push(asset);
      reply(asset, 201);
    } else if (url.pathname === `${prefix}/1` && request.method === 'PATCH') {
      published++;
      Object.assign(release, JSON.parse(body));
      reply(release);
    } else {
      reply({ message: 'Unexpected request' }, 400);
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const script = fileURLToPath(new URL('../tools/publish-github-release.mjs', import.meta.url));

  function run() {
    return new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [script], {
        cwd: fixture,
        env: {
          ...process.env,
          GITHUB_API_URL: base,
          GITHUB_REPOSITORY: 'staticcanvas/foxinsearch',
          GITHUB_REF_NAME: 'v0.4.0-release',
          GITHUB_TOKEN: 'test-fixture',
        },
        stdio: ['ignore', 'ignore', 'pipe'],
      });
      let output = '';
      child.stderr.setEncoding('utf8');
      child.stderr.on('data', data => { output += data; });
      child.on('error', reject);
      child.on('exit', code => resolve({ code, output }));
    });
  }

  const failed = await run();
  assert.equal(failed.code, 1, failed.output);
  assert.match(failed.output, /Fixture upload interrupted/);
  assert.equal(release.draft, true);
  assert.equal(assets.length, 1);

  const resumed = await run();
  assert.equal(resumed.code, 0, resumed.output);
  assert.equal(release.draft, false);

  const repeated = await run();
  assert.equal(repeated.code, 0, repeated.output);
  assert.equal(creations, 1);
  assert.equal(published, 1);
  assert.deepEqual(uploads, ['SHA256SUMS', 'bundle.zip', 'bundle.zip']);
});
