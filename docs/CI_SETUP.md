# GitLab CI/CD Setup Guide

This guide explains how to set up automated building and deployment for the Foxin Search package.

## 🚀 Features

- **Automated Linting**: Runs ESLint on every merge request and main branch
- **Automated Testing**: Runs Jest tests with coverage reporting
- **Automated Building**: Builds the package using Rollup
- **npm Publishing**: Publishes to npm (manual or automatic)
- **jsDelivr CDN**: Automatically available via jsDelivr after npm publish
- **GitLab Releases**: Creates releases automatically on tag push

## 📋 Prerequisites

1. **npm Account**: You need an npm account to publish packages
2. **npm Token**: Generate an npm access token for CI/CD

## 🔧 Setup Steps

### 1. Create npm Access Token

1. Go to [npmjs.com](https://www.npmjs.com/) and log in
2. Click on your profile → **Access Tokens**
3. Click **Generate New Token** → **Automation** (for CI/CD)
4. Copy the token (you won't see it again!)

### 2. Add npm Token to GitLab

1. Go to your GitLab project
2. Navigate to **Settings** → **CI/CD** → **Variables**
3. Click **Add variable**
4. Set:
   - **Key**: `NPM_TOKEN`
   - **Value**: Your npm token (paste it here)
   - **Type**: Variable
   - **Protected**: ✅ (recommended)
   - **Masked**: ✅ (recommended)
5. Click **Add variable**

### 3. Update package.json

Make sure your `package.json` has:
- Correct `name` (must match npm package name)
- Correct `version`
- `files` array includes all files to publish
- `repository` URL is correct

### 4. Test the Pipeline

1. Push your code to GitLab
2. Go to **CI/CD** → **Pipelines**
3. Watch the pipeline run through:
   - ✅ lint
   - ✅ test
   - ✅ build

## 📦 Publishing to npm

### Manual Publishing

1. Create a git tag:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. Go to **CI/CD** → **Pipelines**
3. Find the pipeline for your tag
4. Click **Play** button on the `deploy:npm` job
5. The package will be published to npm

### Automatic Publishing

For semantic version tags (v1.0.0, 1.0.0, etc.), publishing happens automatically:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The pipeline will automatically:
1. Build the package
2. Publish to npm
3. Create a GitLab release

## 🌐 jsDelivr CDN

Once published to npm, your package is automatically available on jsDelivr:

### UMD Build (Browser)
```html
<script src="https://cdn.jsdelivr.net/npm/foxin-search@1.0.0/dist/foxin.min.js"></script>
```

### ESM Build (Module)
```javascript
import Foxin from 'https://cdn.jsdelivr.net/npm/foxin-search@1.0.0/dist/foxin.esm.js';
```

### Latest Version
```html
<script src="https://cdn.jsdelivr.net/npm/foxin-search/dist/foxin.min.js"></script>
```

### Version Ranges
```html
<!-- Specific version -->
<script src="https://cdn.jsdelivr.net/npm/foxin-search@1.0.0/dist/foxin.min.js"></script>

<!-- Latest patch of 1.x -->
<script src="https://cdn.jsdelivr.net/npm/foxin-search@1/dist/foxin.min.js"></script>

<!-- Latest minor of 1.0.x -->
<script src="https://cdn.jsdelivr.net/npm/foxin-search@1.0/dist/foxin.min.js"></script>
```

## 📝 Versioning

Follow [Semantic Versioning](https://semver.org/):
- **MAJOR** (1.0.0): Breaking changes
- **MINOR** (0.1.0): New features, backward compatible
- **PATCH** (0.0.1): Bug fixes, backward compatible

### Creating a Release

1. Update version in `package.json`:
   ```json
   {
     "version": "1.0.0"
   }
   ```

2. Commit and push:
   ```bash
   git add package.json
   git commit -m "chore: bump version to 1.0.0"
   git push
   ```

3. Create and push tag:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

## 🔍 Pipeline Stages

### 1. Lint Stage
- Runs ESLint on all JavaScript files
- Fails if linting errors are found
- Runs on: merge requests, main branch, tags

### 2. Test Stage
- Runs Jest tests
- Generates coverage reports
- Fails if tests fail
- Runs on: merge requests, main branch, tags

### 3. Build Stage
- Builds the package using Rollup
- Creates `dist/` folder with bundles
- Saves artifacts for deployment
- Runs on: merge requests, main branch, tags

### 4. Deploy Stage
- **deploy:npm**: Manual deployment (any tag)
- **deploy:npm:auto**: Automatic deployment (semantic version tags)
- **release**: Creates GitLab release

## 🛠️ Troubleshooting

### npm Publish Fails

**Error**: `NPM_TOKEN not set`
- **Solution**: Add `NPM_TOKEN` variable in GitLab CI/CD settings

**Error**: `You do not have permission to publish`
- **Solution**: Check npm token permissions and package name availability

**Error**: `Package name already exists`
- **Solution**: Use a different package name or check if you own the package

### Build Fails

**Error**: `Cannot find module`
- **Solution**: Run `npm ci` locally to verify dependencies

**Error**: `Rollup build failed`
- **Solution**: Check `rollup.config.js` and source files

### Tests Fail

**Error**: `Test suite failed`
- **Solution**: Run `npm test` locally to debug

## 📚 Additional Resources

- [GitLab CI/CD Documentation](https://docs.gitlab.com/ee/ci/)
- [npm Publishing Guide](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)
- [jsDelivr Documentation](https://www.jsdelivr.com/documentation)
- [Semantic Versioning](https://semver.org/)

## 🔐 Security Notes

- Never commit `NPM_TOKEN` to the repository
- Use GitLab CI/CD variables for sensitive data
- Enable "Masked" and "Protected" options for tokens
- Rotate tokens regularly

