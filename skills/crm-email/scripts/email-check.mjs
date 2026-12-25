// Structure check for a built email: lang, direction, alt text, links,
// size, hidden text, unsubscribe link, and the one-click headers.
// It reads structure only: it cannot judge contrast or wording.
import { readFileSync } from 'node:fs';

const ARABIC = /[؀-ۿݐ-ݿ]/;
// Judgment threshold: Gmail clips long messages; limit not verified.
const SIZE_WARN = 100 * 1024;
const VAGUE = /^(click here|here|read more|link)$/i;

export function checkHtml(html) {
  const issues = [];
  const add = (id, msg) => issues.push({ id, msg });
  if (!/<html[^>]*\blang\s*=\s*["'][a-z-]+["']/i.test(html)) {
    add('lang', 'html has no lang attribute');
  }
  const text = html.replace(/<[^>]*>/g, ' ');
  if (ARABIC.test(text) && !/\bdir\s*=\s*["']rtl["']/i.test(html)) {
    add('dir', 'Arabic text with no dir="rtl" anywhere');
  }
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt\s*=/.test(m[0])) {
      add('alt', 'img with no alt: ' + m[0].slice(0, 40));
    }
  }
  for (const m of html.matchAll(/<table\b[^>]*>/gi)) {
    if (!/\brole\s*=\s*["']presentation["']/i.test(m[0])) {
      add('table-role', 'table without role="presentation"');
      break;
    }
  }
  for (const m of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
    const label = m[1].replace(/<[^>]*>/g, '').trim();
    if (VAGUE.test(label)) add('link-text', 'vague link text: ' + label);
  }
  if (!/href\s*=\s*["'][^"']*unsubscribe/i.test(html)
    && !/\{\{\s*unsubscribe|\*\|UNSUB\|\*|%%unsub/i.test(html)) {
    add('unsubscribe', 'no unsubscribe link found');
  }
  const hidden = (html.match(/display\s*:\s*none/gi) || []).length;
  if (hidden > 1) add('hidden', `display:none used ${hidden} times`);
  const bytes = Buffer.byteLength(html, 'utf8');
  if (bytes > SIZE_WARN) add('size', `html is ${bytes} bytes; may clip`);
  return { ok: issues.length === 0, bytes, issues };
}

export function checkHeaders(raw) {
  const head = raw.split(/\r?\n\r?\n/)[0].replace(/\r?\n[ \t]+/g, ' ');
  const get = (n) => head.match(new RegExp('^' + n + ':\\s*(.*)$', 'im'));
  const issues = [];
  const lu = get('List-Unsubscribe');
  const post = get('List-Unsubscribe-Post');
  if (!lu) issues.push({ id: 'lu', msg: 'no List-Unsubscribe header' });
  else if (!/<https:\/\/[^>]+>/i.test(lu[1])) {
    issues.push({ id: 'lu-https', msg: 'List-Unsubscribe: no https URI' });
  }
  if (!post || !/List-Unsubscribe=One-Click/i.test(post[1])) {
    issues.push({ id: 'lu-post', msg: 'no List-Unsubscribe-Post: One-Click' });
  }
  if (!/^DKIM-Signature:/im.test(head)) {
    issues.push({ id: 'dkim', msg: 'no DKIM-Signature header' });
  }
  return { ok: issues.length === 0, issues };
}

if (process.argv[1] && process.argv[1].endsWith('email-check.mjs')) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: node email-check.mjs file.html|file.eml');
    process.exit(2);
  }
  const body = readFileSync(file, 'utf8');
  const r = file.endsWith('.eml') ? checkHeaders(body) : checkHtml(body);
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
}
