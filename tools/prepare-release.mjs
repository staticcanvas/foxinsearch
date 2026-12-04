import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const stage = resolve('dist/foxinsearch');
const output = resolve('release-assets');
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, encoding: 'utf8' }).trim();
const { name, version } = json('package.json');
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
assert.equal(jsr.exports['.'], staged.exports.import, 'JSR must expose the staged ESM bundle');
assert.equal(readFileSync(resolve(stage, 'README.md'), 'utf8'), readFileSync('README-npm.md', 'utf8'));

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
  }
}

const esm = await import(pathToFileURL(resolve(stage, staged.exports.import)));
for (const symbol of ['FoxinSearch', 'createFoxinAnimationTypeflow', 'prebuildFoxinSearchIndex']) {
  assert.equal(typeof esm[symbol], 'function', `Missing ESM export ${symbol}`);
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
const [pack] = JSON.parse(run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', output], stage));
const packedFiles = new Set(pack.files.map(file => file.path));
for (const file of [
  ...browserFiles.map(file => `dist/${file}`), staged.types.replace(/^\.\//, ''),
  staged.bin['foxinsearch-index'].replace(/^\.\//, ''), 'LICENSE', 'README.md',
]) {
  assert(packedFiles.has(file), `Missing from npm tarball: ${file}`);
}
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

const files = [...browserFiles, archive, pack.filename];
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
const range = previousTag ? `${previousTag}..HEAD` : 'HEAD';
const commits = run('git', ['log', '--no-merges', '--format=%H%x09%s', range]).split('\n').filter(Boolean);
const groups = [
  ['Breaking changes', subject => /^[\w-]+(?:\([^)]+\))?!:/.test(subject)],
  ['Features', subject => /^feat(?:\([^)]+\))?:/.test(subject)],
  ['Fixes', subject => /^fix(?:\([^)]+\))?:/.test(subject)],
  ['Other changes', () => true],
].map(([heading, matches]) => ({ heading, matches, entries: [] }));
for (const commit of commits) {
  const [sha, subject] = commit.split('\t', 2);
  groups.find(group => group.matches(subject)).entries.push(
    `- ${subject} ([\`${sha.slice(0, 7)}\`](${repoUrl}/commit/${sha}))`,
  );
}
const notes = groups.filter(group => group.entries.length)
  .map(group => `### ${group.heading}\n\n${group.entries.join('\n')}`).join('\n\n');
writeFileSync(resolve(output, 'release-notes.md'), (notes || 'No commits to list for this release.') + '\n');

const checksummed = [...files, 'generic-package-links.json', 'generic-package-checksums.json', 'release-notes.md'];
writeFileSync(resolve(output, 'SHA256SUMS'), checksummed.map(file => `${checksum(file)}  ${file}\n`).join(''));

const cdn = `https://cdn.jsdelivr.net/npm/${name}@${version}/dist`;
const unpkg = `https://unpkg.com/${name}@${version}/dist`;
const releaseBody = [
  `# Foxinsearch ${version}`,
  notes || 'No commits to list for this release.',
  '## Packages',
  `[npm](https://www.npmjs.com/package/${name}/v/${version}) · [JSR](https://jsr.io/${name}@${version}) · [Documentation](https://staticcanvas.github.io/foxinsearch/)`,
  '| Bundle | jsDelivr | unpkg |\n| --- | --- | --- |\n' + bundles.map(file =>
    `| \`${file}\` | [Download](${cdn}/${file}) | [Download](${unpkg}/${file}) |`).join('\n'),
  '## Usage',
  'Load Lunr before initializing Foxinsearch in the browser.',
  `\`\`\`html\n<script src="https://cdn.jsdelivr.net/npm/lunr@2.3.9/lunr.min.js"></script>\n<script src="${cdn}/${project}.min.js"></script>\n\`\`\``,
  `\`\`\`js\nimport { FoxinSearch } from '${cdn}/${project}.esm.js';\n\`\`\``,
  `The browser archive, maps, npm tarball, release metadata, and [SHA256SUMS](${downloadUrl}/SHA256SUMS) are attached to this release.`,
].join('\n\n') + '\n';
writeFileSync(resolve(output, 'release-body.md'), releaseBody);
console.log(`Prepared ${name}@${version} (${tag})`);
