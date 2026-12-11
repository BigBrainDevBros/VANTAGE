#!/usr/bin/env node
/**
 * Zero-dependency offline smoke test for VANTAGE's single-file entrypoint (index.html).
 * Validates HTML structure, parses all inline <script> blocks with Node's vm.Script,
 * and checks that offline single-file invariants remain intact.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'index.html');

const errors = [];

if (!fs.existsSync(indexPath)) {
  errors.push('Missing index.html entrypoint');
} else {
  const html = fs.readFileSync(indexPath, 'utf8');
  if (!/<!doctype html>/i.test(html)) {
    errors.push('index.html missing <!DOCTYPE html> declaration');
  }
  if (!/<title>[^<]+<\/title>/i.test(html)) {
    errors.push('index.html missing non-empty <title> element');
  }
  if (!/<canvas\b/i.test(html)) {
    errors.push('index.html missing <canvas> element');
  }

  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  const scripts = [...html.matchAll(scriptRegex)];
  if (scripts.length === 0) {
    errors.push('index.html contains no <script> blocks');
  }

  let parsedBytes = 0;
  for (let i = 0; i < scripts.length; i += 1) {
    const attrs = scripts[i][1] || '';
    const body = scripts[i][2] || '';
    const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (srcMatch) {
      const target = srcMatch[1];
      if (!/^https?:\/\//i.test(target) && !fs.existsSync(path.resolve(root, target))) {
        errors.push(`Broken local script reference in index.html: ${target}`);
      }
      continue;
    }
    if (!body.trim()) continue;
    try {
      new vm.Script(body, { filename: `index.html#script-${i}` });
      parsedBytes += body.length;
    } catch (err) {
      errors.push(`Syntax error in index.html inline script #${i}: ${err.message}`);
    }
  }

  if (parsedBytes === 0) {
    errors.push('No inline JavaScript parsed from index.html');
  }
}

if (errors.length > 0) {
  for (const err of errors) {
    console.error(`[smoke-test] FAIL: ${err}`);
  }
  process.exit(1);
}

console.log('[smoke-test] PASS: VANTAGE index.html structure and inline JavaScript syntax verified.');
