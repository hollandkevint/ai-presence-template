#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

export const PLACEHOLDER_PATTERNS = [
  ['name', /\bYour Name\b/i],
  ['title', /\bWhat You Do\b/i],
  ['placeholder sentence', /One sentence (?:that tells|about who you are)/i],
  ['project name', /\b(?:Another )?Project or Role(?: Name)?\b/i],
  ['optional project', /\bOne More \(optional\)\b/i],
  ['example skill', /\bSpecific skill or domain\b/i],
  ['example expertise', /\b(?:Another one|And another|Maybe one more)\b/i],
  ['numbered area', /\bArea [1-3]\b/i],
  ['numbered project', /\bProject\/Role [1-3]\b/i],
  ['example contact', /\byou@example\.com\b/i],
  ['example profile', /\byour(?:profile|username)\b/i],
  ['example site', /\byoursite\.com\b/i],
  ['template instruction', /\b(?:Write two short paragraphs|Link to your blog)\b/i],
];

function parseTags(html) {
  const errors = [];
  const stack = [];
  const tagPattern = /<!--[\s\S]*?-->|<![^>]*>|<\/?[A-Za-z][^>]*>/g;

  if (!/^\s*<!doctype\s+html\b/i.test(html)) {
    errors.push('index.html must start with an HTML doctype');
  }

  for (const match of html.matchAll(tagPattern)) {
    const token = match[0];
    if (token.startsWith('<!--') || token.startsWith('<!')) continue;

    const tagMatch = token.match(/^<\/?\s*([A-Za-z][\w:-]*)/);
    if (!tagMatch) continue;
    const tag = tagMatch[1].toLowerCase();

    if (token.startsWith('</')) {
      const expected = stack.pop();
      if (expected !== tag) {
        errors.push(`unexpected closing tag </${tag}>; expected </${expected || 'nothing'}>`);
      }
    } else if (!VOID_ELEMENTS.has(tag) && !token.endsWith('/>')) {
      stack.push(tag);
    }
  }

  if (stack.length > 0) {
    errors.push(`unclosed tag <${stack[stack.length - 1]}>`);
  }

  const required = [
    ['<html lang="...">', /<html\b[^>]*\blang\s*=\s*["'][^"']+["']/i],
    ['<head>', /<head\b/i],
    ['<title>', /<title\b[^>]*>[^<]+<\/title>/i],
    ['<body>', /<body\b/i],
  ];
  for (const [label, pattern] of required) {
    if (!pattern.test(html)) errors.push(`index.html must contain ${label}`);
  }

  return errors;
}

function findPlaceholders(text, filename) {
  return PLACEHOLDER_PATTERNS
    .filter(([, pattern]) => pattern.test(text))
    .map(([label]) => `${filename}: ${label}`);
}

export function inspectDirectory(root, { mode = 'template' } = {}) {
  const indexPath = resolve(root, 'index.html');
  const llmsPath = resolve(root, 'llms.txt');
  const errors = [];
  const placeholders = [];
  let indexHtml;
  let llmsText;

  try {
    indexHtml = readFileSync(indexPath, 'utf8');
  } catch {
    errors.push('index.html is missing or unreadable');
  }
  try {
    llmsText = readFileSync(llmsPath, 'utf8');
  } catch {
    errors.push('llms.txt is missing or unreadable');
  }

  if (indexHtml) {
    errors.push(...parseTags(indexHtml));
    placeholders.push(...findPlaceholders(indexHtml, 'index.html'));
  }
  if (llmsText) placeholders.push(...findPlaceholders(llmsText, 'llms.txt'));

  if (mode === 'published') {
    errors.push(...placeholders.map((placeholder) => `published copy still contains ${placeholder}`));
  }

  return { errors, placeholders };
}

function usage() {
  console.error('Usage: node scripts/check-template.mjs --template|--published [directory]');
}

function main(argv) {
  const mode = argv.includes('--published') ? 'published' : argv.includes('--template') ? 'template' : null;
  if (!mode) {
    usage();
    return 2;
  }

  const modeIndex = argv.indexOf(`--${mode}`);
  const rootArg = argv[modeIndex + 1] && !argv[modeIndex + 1].startsWith('-') ? argv[modeIndex + 1] : '.';
  const result = inspectDirectory(resolve(rootArg), { mode });
  if (result.errors.length > 0) {
    for (const error of result.errors) console.error(`ERROR: ${error}`);
    return 1;
  }

  const placeholderNote = mode === 'template'
    ? ` (${result.placeholders.length} example placeholders allowed)`
    : '';
  console.log(`Template check passed for ${mode} mode${placeholderNote}.`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
