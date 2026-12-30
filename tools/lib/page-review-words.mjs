// What the rubric reads of a built site: its own words and what the order
// says is true. Nothing is made up here.
import fs from 'node:fs';
import path from 'node:path';
import { codeWords } from './page-code-words.mjs';
import { orderContext } from './order-context.mjs';

const clean = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
const every = (html, re) => [...html.matchAll(re)].map((m) => clean(m[1]))
  .filter(Boolean);

export function pageWords(dir, order) {
  const file = ['en/index.html', 'index.html'].map((p) => path.join(dir, p))
    .find((p) => fs.existsSync(p));
  if (!file) throw new Error('page review: the build holds no home page');
  const html = fs.readFileSync(file, 'utf8')
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  const [headline] = every(html, /<h1[^>]*>([\s\S]*?)<\/h1>/g);
  if (!headline) throw new Error('page review: the home page has no heading');
  return { piece: { headline,
    ctas: [...new Set(every(html,
      /<a[^>]*class="[^"]*(?:btn|button|cta)[^"]*"[^>]*>([\s\S]*?)<\/a>/g))],
    copy: [...every(html, /<(?:h2|h3|p)[^>]*>([\s\S]*?)<\/(?:h2|h3|p)>/g),
      ...codeWords(dir)] },
  brief: { business: order.client ?? 'the client',
    // one fact a line, as the rubric takes them
    facts: orderContext(order).split(/[\u0000-\u001f\u007f-\u009f]+/)
      .map((l) => l.trim()).filter(Boolean),
    results: [] } };
}
