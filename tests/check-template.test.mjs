import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, test } from 'node:test';
import { inspectDirectory } from '../scripts/check-template.mjs';

const tempRoots = [];

const templateIndex = `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8"><title>Your Name</title></head>
<body><h1>Your Name</h1><p>One sentence that tells people who you are.</p></body>
</html>
`;
const templateLlms = `# Your Name

Write two short paragraphs about who you are.
`;

const validIndex = `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8"><title>Alex Rivera</title></head>
<body><h1>Alex Rivera</h1><p>Data product builder.</p></body>
</html>
`;
const validLlms = `# Alex Rivera

Alex Rivera builds data products and writes about evidence.
`;

afterEach(async () => {
  await Promise.all(tempRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

async function writeCopy({ index = validIndex, llms = validLlms } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'ai-presence-template-'));
  tempRoots.push(root);
  await writeFile(join(root, 'index.html'), index);
  await writeFile(join(root, 'llms.txt'), llms);
  return root;
}

async function writeTemplateCopy() {
  return writeCopy({ index: templateIndex, llms: templateLlms });
}

describe('template checks', () => {
  test('a controlled template fixture permits example placeholders', async () => {
    const root = await writeTemplateCopy();

    const result = inspectDirectory(root, { mode: 'template' });

    assert.deepEqual(result.errors, []);
    assert.ok(result.placeholders.length > 0);
  });

  test('published mode rejects placeholders', async () => {
    const root = await writeCopy({ index: validIndex.replace('Alex Rivera', 'Your Name') });

    const result = inspectDirectory(root, { mode: 'published' });

    assert.ok(result.errors.some((error) => error.includes('published copy still contains')));
  });

  test('published mode accepts completed copies', async () => {
    const root = await writeCopy();

    const result = inspectDirectory(root, { mode: 'published' });

    assert.deepEqual(result.errors, []);
    assert.deepEqual(result.placeholders, []);
  });

  test('both modes reject malformed HTML', async () => {
    const root = await writeCopy({ index: validIndex.replace('</body>', '</main>') });

    const result = inspectDirectory(root, { mode: 'published' });

    assert.ok(result.errors.some((error) => error.includes('unexpected closing tag')));
  });
});
