#!/usr/bin/env node
/**
 * Margonem Nocturne Theme — Zero-dependency CSS bundler, validator & minifier
 * Usage: node scripts/build.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src', 'css');
const SVG_DIR = path.join(ROOT, 'src', 'svg');
const DIST_DIR = path.join(ROOT, 'dist');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

function inlineSVGs(css) {
  return css.replace(/\{\{SVG:([a-z0-9_-]+)\}\}/gi, (_, name) => {
    const svgPath = path.join(SVG_DIR, `${name}.svg`);
    const raw = fs.readFileSync(svgPath, 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();
    const encoded = encodeURIComponent(raw)
      .replace(/'/g, '%27')
      .replace(/"/g, '%22');
    return `url("data:image/svg+xml,${encoded}")`;
  });
}

function validateBraces(css, filename) {
  let depth = 0;
  let inComment = false;
  let inString = null;

  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    const next = css[i + 1];

    if (inComment) {
      if (c === '*' && next === '/') {
        inComment = false;
        i++;
      }
      continue;
    }

    if (inString) {
      if (c === '\\') {
        i++;
        continue;
      }
      if (c === inString) inString = null;
      continue;
    }

    if (c === '/' && next === '*') {
      inComment = true;
      i++;
      continue;
    }

    if (c === '"' || c === "'") {
      inString = c;
      continue;
    }

    if (c === '{') depth++;
    if (c === '}') {
      depth--;
      if (depth < 0) {
        throw new Error(`Unexpected closing '}' in ${filename}`);
      }
    }
  }

  if (inComment) throw new Error(`Unclosed comment in ${filename}`);
  if (inString) throw new Error(`Unclosed string in ${filename}`);
  if (depth !== 0) throw new Error(`Unbalanced braces (depth=${depth}) in ${filename}`);
}

function minifyCSS(css) {
  return css
    // Remove comments
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Collapse whitespace
    .replace(/\s+/g, ' ')
    // Remove space around structural punctuation (safe for calc() operators)
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    // Remove trailing semicolons before }
    .replace(/;}/g, '}')
    // Restore required space after : inside pseudo-classes or media queries if needed
    .replace(/@media\s*\(/g, '@media (')
    .replace(/\band\(/g, 'and (')
    .trim();
}

function build() {
  const files = fs
    .readdirSync(SRC_DIR)
    .filter((f) => f.endsWith('.css'))
    .sort();

  if (files.length === 0) {
    throw new Error('No CSS source files found in src/css');
  }

  const chunks = [];
  for (const file of files) {
    const fullPath = path.join(SRC_DIR, file);
    const content = inlineSVGs(fs.readFileSync(fullPath, 'utf8'));
    validateBraces(content, file);
    chunks.push(content.trim());
  }

  const banner = `/*! Margonem Nocturne Theme v${PKG.version} | Muted Dark Violet | MIT License */\n`;
  const combined = banner + '\n' + chunks.join('\n\n') + '\n';
  const minified = banner + minifyCSS(chunks.join('\n')) + '\n';

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(path.join(DIST_DIR, 'nocturne.css'), combined, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'nocturne.min.css'), minified, 'utf8');

  const rawBytes = Buffer.byteLength(combined, 'utf8');
  const minBytes = Buffer.byteLength(minified, 'utf8');
  const gzBytes = zlib.gzipSync(minified).length;

  console.log(`[Nocturne Build] Bundled ${files.length} CSS modules successfully:`);
  console.log(`  - dist/nocturne.css     : ${(rawBytes / 1024).toFixed(2)} KB`);
  console.log(`  - dist/nocturne.min.css : ${(minBytes / 1024).toFixed(2)} KB (${(gzBytes / 1024).toFixed(2)} KB gzipped)`);
}

build();
