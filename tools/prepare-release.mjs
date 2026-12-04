import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderReleaseNotes } from './release-notes.mjs';

const root = process.cwd();
const stage = resolve('dist/foxinsearch');
const output = resolve('release-assets');
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, encoding: 'utf8' }).trim();
const { name, version } = json('package.json');
const { changelogBaseline } = json('.rivet/repo_config.json');
const lock = json('package-lock.json');
const staged = json(resolve(stage, 'package.json'));
const jsr = json(resolve(stage, 'jsr.jsonc'));
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[\w.-]+)?(?:\+[\w.-]+)?$/;
assert(semver.test(version), `Invalid package version: ${version}`);
assert.equal(lock.version, version, 'Lockfile version');
assert.equal(lock.packages[''].version, version, 'Lockfile root version');
for (const manifest of [staged, jsr]) {
  assert.equal(manifest.name, name, 'Staged package name');
  assert.equal(manifest.version, version, 'Staged package version');
}
assert(!staged.private, 'The staged package must be publishable');
assert.equal(jsr.exports['.'], staged.exports['.'].import, 'JSR must expose the staged ESM bundle');
const registryReadme = readFileSync('README-npm.md');
assert.deepEqual(readFileSync(resolve(stage, 'README.md')), registryReadme, 'Staged README');
for (const file of ['README.md', 'README-npm.md']) {
  assert.doesNotMatch(readFileSync(file, 'utf8'),
    /gitlab\.com\/staticcanvas\/foxinsearch|staticcanvas\.gitlab\.io\/foxinsearch|img\.shields\.io\/gitlab\//i,
    `Old repository link in ${file}`);
}

const [baseVersion, metadata] = version.split('+');
const releaseTag = `v${baseVersion}-release${metadata ? '+' + metadata : ''}`;
const tag = process.argv[2] ?? (process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : releaseTag);
assert([version, `v${version}`, releaseTag, releaseTag.slice(1)].includes(tag),
  `Tag ${tag} does not match package version ${version}`);

const repository = process.env.GITHUB_REPOSITORY ?? 'staticcanvas/foxinsearch';
const server = process.env.GITHUB_SERVER_URL ?? 'https://github.com';
const repoUrl = `${server}/${repository}`;
const downloadUrl = `${repoUrl}/releases/download/${encodeURIComponent(tag)}`;
const project = name.split('/').at(-1);
const bundles = ['.js', '.min.js', '.esm.js', '.esm.min.js'].map(suffix => project + suffix);
const browserFiles = bundles.flatMap(file => [file, `${file}.map`]);

for (const file of browserFiles) {
  const source = readFileSync(resolve(stage, 'dist', file), 'utf8');
  if (file.endsWith('.map')) {
    assert(JSON.parse(source).sources.length, `Missing sources in ${file}`);
  } else {
    assert(source.includes(`@Version v${version}`), `Version banner mismatch in ${file}`);
    if (file.endsWith('.min.js')) {
      assert(Buffer.byteLength(source) <= 48 * 1024, `Minified bundle exceeds 48 KiB: ${file}`);
    }
  }
}

const esm = await import(pathToFileURL(resolve(stage, staged.exports['.'].import)));
for (const symbol of ['FoxinSearch', 'createFoxinAnimationTypeflow', 'createFoxinLoggerLogcad', 'prebuildFoxinSearchIndex']) {
  assert.equal(typeof esm[symbol], 'function', `Missing ESM export ${symbol}`);
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
const [pack] = JSON.parse(run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', output], stage));
const packedFiles = new Set(pack.files.map(file => file.path));
for (const file of [
  ...browserFiles.map(file => `dist/${file}`), staged.types.replace(/^\.\//, ''),
  staged.bin['foxinsearch-index'].replace(/^\.\//, ''), 'LICENSE', 'README.md', 'themes/css/foxin.css', 'themes/css/nano.ui.css',
]) {
  assert(packedFiles.has(file), `Missing from npm tarball: ${file}`);
}
const packedReadme = execFileSync('tar', ['-xOf', resolve(output, pack.filename), 'package/README.md']);
assert.deepEqual(packedReadme, registryReadme, 'npm tarball README');
assert(![...packedFiles].some(file => file.endsWith('.html') || file === 'dist/search.json'),
  'Hugo output leaked into the npm tarball');

for (const file of browserFiles) {
  copyFileSync(resolve(stage, 'dist', file), resolve(output, file));
}
const archive = `${project}-${version}-browser.tar.gz`;
const timestamp = process.env.SOURCE_DATE_EPOCH ?? run('git', ['show', '-s', '--format=%ct', 'HEAD']);
run('tar', [
  '--sort=name', `--mtime=@${timestamp}`, '--owner=0', '--group=0', '--numeric-owner',
  '-czf', resolve(output, archive), '--', ...browserFiles,
], resolve(stage, 'dist'));

const zip = `${project}-${version}-browser.zip`;
const temporary = mkdtempSync(resolve(output, '.zip-'));
try {
  const modified = new Date(Number(timestamp) * 1000);
  for (const file of browserFiles) {
    const copy = resolve(temporary, file);
    copyFileSync(resolve(output, file), copy);
    chmodSync(copy, 0o644);
    utimesSync(copy, modified, modified);
  }
  execFileSync('zip', ['-q', '-X', resolve(output, zip), ...browserFiles], {
    cwd: temporary,
    env: { ...process.env, TZ: 'UTC' },
  });
} finally {
  rmSync(temporary, { recursive: true, force: true });
}

const files = [...browserFiles, archive, zip, pack.filename];
const checksum = file => createHash('sha256').update(readFileSync(resolve(output, file))).digest('hex');
const metadataFiles = files.map(file_name => ({
  file_name,
  download_url: `${downloadUrl}/${encodeURIComponent(file_name)}`,
  checksum: checksum(file_name),
  size: statSync(resolve(output, file_name)).size,
}));
writeFileSync(resolve(output, 'generic-package-links.json'), JSON.stringify(metadataFiles, null, 2) + '\n');
writeFileSync(resolve(output, 'generic-package-checksums.json'), JSON.stringify(
  metadataFiles.map(({ file_name, checksum }) => ({ file_name, checksum })), null, 2,
) + '\n');

const previousTag = run('git', ['tag', '--merged', 'HEAD', '--sort=-version:refname'])
  .split('\n').find(candidate => candidate !== tag && /^v?\d+\.\d+\.\d+(?:[-+].*)?$/.test(candidate) &&
    run('git', ['rev-list', '--count', `${candidate}..HEAD`]) !== '0');
const range = `${previousTag ?? changelogBaseline}..HEAD`;
const rawCommits = run('git', ['log', '--no-merges', '-z', '--format=%H%x00%B', range]).split('\0');
const commits = [];
for (let i = 0; i + 1 < rawCommits.length; i += 2) {
  commits.push({ hash: rawCommits[i], message: rawCommits[i + 1] });
}
const rawChangelog = readFileSync('CHANGELOG.md', 'utf8').replace(/\r\n/g, '\n');
const versionHeading = `## [${version}]`;
const start = rawChangelog.split(/^## /m).find(section => `## ${section.split('\n')[0]}`.startsWith(versionHeading));
const fallback = start?.slice(start.indexOf('\n') + 1).replace(/^<!--.*?-->$/gm, '').trim() ||
  (existsSync('release-notes.md') ? readFileSync('release-notes.md', 'utf8') : '');
const notes = renderReleaseNotes(commits, fallback, repoUrl);
writeFileSync(resolve(output, 'release-notes.md'), `${notes}\n`);

const checksummed = [...files, 'generic-package-links.json', 'generic-package-checksums.json', 'release-notes.md'];
writeFileSync(resolve(output, 'SHA256SUMS'), checksummed.map(file => `${checksum(file)}  ${file}\n`).join(''));

const cdn = `https://cdn.jsdelivr.net/npm/${name}@${version}/dist`;
const unpkg = `https://unpkg.com/${name}@${version}/dist`;
const bodyValues = {
  package: name,
  project,
  version,
  notes,
  readme: readFileSync(resolve(stage, 'README.md'), 'utf8').trim(),
  registryLinks: `[npm](https://www.npmjs.com/package/${name}/v/${version}) · [JSR](https://jsr.io/${name}@${version}) · [Documentation](https://staticcanvas.github.io/foxinsearch/)`,
  cdnLinks: '| Bundle | jsDelivr | unpkg |\n| --- | --- | --- |\n' + bundles.map(file =>
    `| \`${file}\` | [Download](${cdn}/${file}) | [Download](${unpkg}/${file}) |`).join('\n'),
  cdn,
  downloads: downloadUrl,
  archive,
  zip,
  tarball: pack.filename,
};
const template = readFileSync('.github/release-body-template.md', 'utf8');
const releaseBody = template.replace(/{{(\w+)}}/g, (_, key) => {
  assert(Object.hasOwn(bodyValues, key), `Unknown release template field: ${key}`);
  return bodyValues[key];
});
writeFileSync(resolve(output, 'release-body.md'), releaseBody);
console.log(`Prepared ${name}@${version} (${tag})`);
