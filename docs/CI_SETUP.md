# GitHub Actions and release setup

The [CI workflow](../.github/workflows/ci.yml) builds the npm and JSR staging directory, checks an installed npm tarball, runs a JSR dry run, and builds and validates the Hugo search index. CI uses the lockfile and Node.js 24.18.0. The Hugo build uses 0.171.0 and checks the downloaded archive against Hugo’s published checksum.

## Triggers

| Event | What runs |
| --- | --- |
| Pull request or push to `develop` | Lint, package and docs checks, and a downloadable build artifact. |
| Push to `main` | The same checks, followed by a GitHub Pages deployment when the checks pass. |
| Push of a version tag | The same checks, npm and JSR publishing, and attachment of the verified assets to a GitHub release. |
| Manual run | Checks only by default. To retry a release, select the existing version tag and set `publish` to true. |

Release tags must match the npm, npm lockfile, and JSR versions. For example, package version `0.4.0` accepts `v0.4.0-release`, `v0.4.0`, or `0.4.0`. Prerelease versions publish to npm’s `next` tag.

## Repository and registry setup

1. On GitHub, enable Actions and make **Lint, build and validate** the required check if the branch is protected.
2. Under **Settings → Pages**, set the build source to **GitHub Actions**. Allow `main` in the `github-pages` environment. The workflow passes the Pages base URL to Hugo and verifies the generated result paths. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)
3. Configure the `release` environment for the intended version tags. On npm, add a GitHub trusted publisher for **staticcanvas/foxinsearch**, workflow **ci.yml**, environment **release**, and allow direct publishing. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
4. In JSR’s package settings, confirm that **staticcanvas/foxinsearch** is linked for OIDC. Set the README source to **Readme** if the package overview should render the published README. [JSR publishing from GitHub Actions](https://jsr.io/docs/publishing-packages#publishing-from-github-actions)

The npm publish job skips an existing version when its tarball matches the staged bytes. It publishes only after a 404. A checksum, registry, or authentication error fails the job. JSR’s CLI also skips already published versions. GitHub release retries reuse existing attachments when their bytes match, upload missing attachments, and surface any mismatch.

## Local commands

Run `npm ci` first. Node.js 24 and Hugo 0.171.0 match the CI setup.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Rebuild the library bundles when source changes. |
| `npm run build` | Build and stage the publishable package in `dist/foxinsearch/`. |
| `npm run lint` | Check library source, tools, and docs scripts. |
| `npm run lint:fix` | Apply ESLint’s supported automatic fixes. |
| `npm run docs:build` | Generate the Hugo site and `search.json` in `public/`. |
| `npm run docs:serve` | Serve the Hugo docs with live reload. |
| `npm run serve:example` | Build and serve the standalone browser example on the first available port starting at 8080. |
| `npm run index:build -- search.json search-index.json` | Prebuild a Lunr JSON index from a document array. |
| `npm run release:prepare` | After building, validate the staged package and prepare archives, release notes, and checksums in `release-assets/`. |

`release:prepare` uses GNU tar, as installed on the CI runner. Run `npm run release:prepare -- v0.4.0-release` to check a particular tag against the manifest versions after updating them. The local scripts build and stage files. Registry publishing runs through the GitHub release workflow.
