#!/usr/bin/env node

import { randomUUID } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import lunr from 'lunr';

import { prebuildFoxinSearchIndex } from '../src/foxinsearch.js';

const [inputPath, outputPath, ...extra] = process.argv.slice(2);
if (!inputPath || !outputPath || extra.length || resolve(inputPath) === resolve(outputPath)) {
  console.error('Usage: foxinsearch-index <documents.json> <prebuilt-index.json> (different paths)');
  process.exitCode = 1;
} else {
  let temporaryPath;
  try {
    const documents = JSON.parse(await readFile(inputPath, 'utf8'));
    const payload = prebuildFoxinSearchIndex(documents, lunr);
    temporaryPath = `${outputPath}.${randomUUID()}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(payload), { flag: 'wx' });
    await rename(temporaryPath, outputPath);
    console.log(`Indexed ${payload.documents.length} documents into ${outputPath}`);
  } catch (error) {
    console.error(`Unable to build the Foxinsearch index. ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (temporaryPath) {
      await rm(temporaryPath, { force: true });
    }
  }
}
