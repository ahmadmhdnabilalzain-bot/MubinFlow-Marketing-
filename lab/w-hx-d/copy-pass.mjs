#!/usr/bin/env node
// Second, light pass over the server-rendered HTML: the licence and
// price sentences and the page's own explanation of itself.
//   node copy-pass.mjs <urls.txt> [--conc 2]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { keyOf } from './harvest-key.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TERMS = /licen[cs]e|free to use|attribution|commercial|cc0|\bmit\b|apache|members|credits? ?(?:are|is)|per year|\/year|gumroad|download/i;

export function textOf(html) {
  const main = /<main[\s\S]*<\/main>/.exec(html)?.[0] || html;
  return main.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

export function sentences(text) {
  const all = text.split(/(?<=[.!?])\s+/).map((s) => s.trim());
  return [...new Set(all.filter((s) => TERMS.test(s)
    && s.length > 15 && s.length < 260))].slice(0, 14);
}

function get(url) {
  for (const wait of [0, 20, 60]) {
    if (wait) execFileSync('sleep', [String(wait)]);
    try {
      return execFileSync('curl', ['-s', '-m', '40', '-w', '\n%{http_code}',
        url], { maxBuffer: 20e6 }).toString();
    } catch { /* retry */ }
  }
  return '\n000';
}

async function main() {
  const urls = fs.readFileSync(process.argv[2], 'utf8').split('\n')
    .filter(Boolean);
  const dir = path.join(HERE, 'raw-copy');
  fs.mkdirSync(dir, { recursive: true });
  for (const u of urls) {
    const k = keyOf(u);
    const f = path.join(dir, `${k.family}__${k.slug}.json`);
    if (fs.existsSync(f)) continue;
    const out = get(u);
    const code = out.slice(out.lastIndexOf('\n') + 1);
    const text = textOf(out.slice(0, out.lastIndexOf('\n')));
    fs.writeFileSync(f, JSON.stringify({ url: u, code, chars: text.length,
      sentences: code === '200' ? sentences(text) : [] }, null, 1));
    await sleep(700);
  }
}
if (import.meta.url === `file://${process.argv[1]}`) await main();
