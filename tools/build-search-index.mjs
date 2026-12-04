#!/usr/bin/env node

import { mkdir, mkdtemp, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { text } from 'node:stream/consumers';
import lunr from 'lunr';

import { prebuildFoxinSearchIndex } from '../src/foxinsearch.js';

const usage = [
  'Usage: foxinsearch-index <documents.json|-> <prebuilt-index.json>',
  '',
  'Pass - as the input to read a JSON array from standard input.',
  'The output must be a different file from the input.',
].join('\n');

function requireText(record, field, location) {
  if (typeof record?.[field] !== 'string' || !record[field].trim()) {
    throw new TypeError(`${location} requires a non-empty "${field}" string.`);
  }
}

function validateDocuments(documents) {
  if (!Array.isArray(documents)) {
    throw new TypeError('Expected a JSON array of search documents.');
  }

  for (const [index, doc] of documents.entries()) {
    const location = `Document ${index + 1}`;
    requireText(doc, 'title', location);
    requireText(doc, 'url', location);
    if (doc.sections === undefined || doc.sections === null) {
      continue;
    }
    if (!Array.isArray(doc.sections)) {
      throw new TypeError(`${location} "sections" must be an array.`);
    }
    for (const [sectionIndex, section] of doc.sections.entries()) {
      const sectionLocation = `${location}, section ${sectionIndex + 1}`;
      requireText(section, 'id', sectionLocation);
      requireText(section, 'title', sectionLocation);
    }
  }
}

async function buildIndex(inputPath, outputPath) {
  if (inputPath !== '-') {
    const input = await realpath(inputPath);
    const output = await realpath(outputPath).catch(error => {
      if (error.code === 'ENOENT') {
        return resolve(outputPath);
      }
      throw error;
    });
    if (input === output || resolve(inputPath) === resolve(outputPath)) {
      throw new Error('The output must be a different file from the input.');
    }
  }

  const data = inputPath === '-' ? await text(process.stdin) : await readFile(inputPath, 'utf8');
  const documents = JSON.parse(data.replace(/^\uFEFF/, ''));
  validateDocuments(documents);
  const payload = prebuildFoxinSearchIndex(documents, lunr);

  const destination = dirname(resolve(outputPath));
  await mkdir(destination, { recursive: true });
  const temporaryDirectory = await mkdtemp(join(destination, '.foxinsearch-'));
  try {
    const temporaryPath = join(temporaryDirectory, 'index.json');
    await writeFile(temporaryPath, JSON.stringify(payload));
    await rename(temporaryPath, outputPath);
  } finally {
    await rm(temporaryDirectory, { force: true, recursive: true });
  }
  console.log(`Indexed ${payload.documents.length} records into ${outputPath}`);
}

const [inputPath, outputPath, ...extra] = process.argv.slice(2);
if (!outputPath && ['--help', '-h'].includes(inputPath)) {
  console.log(usage);
} else if (!inputPath || !outputPath || outputPath === '-' || extra.length) {
  console.error(usage);
  process.exitCode = 1;
} else {
  try {
    await buildIndex(inputPath, outputPath);
  } catch (error) {
    console.error(`Unable to build the Foxinsearch index from ${inputPath === '-' ? 'standard input' : inputPath}. ${error.message}`);
    process.exitCode = 1;
  }
}
