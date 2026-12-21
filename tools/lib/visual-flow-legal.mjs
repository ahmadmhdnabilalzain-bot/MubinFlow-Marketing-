// `legal <order.json> --page privacy|terms --lang en|ar
// (--from-url <url> | --file <path>)`: files the client's own legal text
// on `order.legalTexts`, word for word, with its source, date and
// fingerprint. A URL is read through tools/web.mjs and only from the
// order's own domain. Nothing is translated and nothing is claimed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { domainOf, plainText, textFaults, urlFault }
  from './legal-text.mjs';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';
import { intakeFile } from './need-sources.mjs';
import { uaeToday } from './uae-today.mjs';

const WEB = fileURLToPath(new URL('../web.mjs', import.meta.url));

async function readPage(url) {
  const { stdout } = await promisify(execFile)(process.execPath,
    [WEB, 'read', url, '--json', '--no-cache'], { maxBuffer: 8e6 });
  return JSON.parse(stdout);
}

/** The text and where it came from, or { why }. */
async function sourced(order, opts, fetchPage) {
  if (opts.file) {
    if (!fs.existsSync(opts.file)) return { why: [`no file ${opts.file}`] };
    return { markdown: fs.readFileSync(opts.file, 'utf8'), notes: [],
      source: `file: ${path.basename(opts.file)}` };
  }
  const url = opts['from-url'];
  if (!url) return { why: ['give --from-url or --file'] };
  const domain = domainOf(order, intakeFile(order));
  if (!domain) return { why: ['the order states no domain of its own'] };
  const bad = urlFault(url, domain);
  if (bad) return { why: [bad] };
  const got = await fetchPage(url);
  const away = urlFault(got.finalUrl, domain);
  if (away) return { why: [away] };
  if (got.status !== 200) return { why: [`${url}: status ${got.status}`] };
  return { markdown: got.markdown, notes: got.notes,
    source: got.finalUrl };
}

/** { entry, text } to file, or { why }. */
export async function legalEntry(order, opts, deps) {
  const { page, lang } = opts;
  if (!['privacy', 'terms'].includes(page)
    || !['en', 'ar'].includes(lang)) {
    return { why: ['--page privacy|terms and --lang en|ar are needed'] };
  }
  const got = await sourced(order, opts, deps.fetchPage ?? readPage);
  if (got.why) return got;
  const text = plainText(got.markdown);
  const why = textFaults(text, lang, got.notes);
  if (why.length > 0) return { why };
  return { text, entry: {
    file: path.join(deps.dir, 'docs', 'legal', `${page}.${lang}.txt`),
    source: got.source, date: uaeToday(Date.now()),
    sha256: crypto.createHash('sha256').update(text).digest('hex') } };
}

export async function legalCommand(file, opts, deps) {
  const order = deps.read(file);
  const got = await legalEntry(order, opts,
    { dir: path.dirname(file), fetchPage: deps.fetchPage });
  if (got.why) return refuse(got.why.map((w) => `legal: ${w}`));
  const { page, lang } = opts;
  const { entry, text } = got;
  const w = await openMakeHost(file, order);
  try {
    fs.mkdirSync(path.dirname(entry.file), { recursive: true });
    fs.writeFileSync(entry.file, text);
    await logEvent(w, { kind: 'agent', id: 'lead' }, 'order-file',
      undefined, `legal-${page}-${lang}`, `the client's own ${page} text `
      + `(${lang}) filed from ${entry.source}, ${entry.sha256.slice(0, 8)}`);
    deps.write(file, { ...order, legalTexts: { ...order.legalTexts,
      [page]: { ...order.legalTexts?.[page], [lang]: entry } } });
  } finally { await w.close(); }
  console.log(`LEGAL ${page} ${lang}: ${text.length} characters from ${
    entry.source}, sha256 ${entry.sha256.slice(0, 8)}`);
}
