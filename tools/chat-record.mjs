#!/usr/bin/env node
// Writes the chat between the owner and the lead into one Markdown file per
// day (UTC), with private things removed. Same input gives the same output.
//   node tools/chat-record.mjs <log.jsonl> <out.md> --private words.txt
//     [--before gap.jsonl]      (--no-private: there is nothing to hide)
// <out.md> docs/history/chat.md writes docs/history/chat-YYYY-MM-DD.md.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { cleanBlock, makeScrubber, wrap } from './lib/chat-text.mjs';

const TWIN_MS = 2 * 60 * 1000;
const HEADING = /^### (Owner|Lead), (\d{4}-\d\d-\d\d \d\d:\d\d)Z$/;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function blocksText(content) {
  const list = typeof content === 'string'
    ? [{ type: 'text', text: content }] : content ?? [];
  const text = list.filter((b) => b.type === 'text')
    .map((b) => cleanBlock(b.text)).filter(Boolean).join('\n\n');
  const picture = list.some((b) => b.type === 'image' || b.type === 'document');
  return text && picture ? `${text}\n\n(A file or picture was attached.)`
    : text;
}

function ownerContent(row) {
  if (row.type === 'user' && row.origin?.kind === 'human') {
    return row.message?.content;
  }
  const a = row.attachment;
  const queued = row.type === 'attachment' && a?.type === 'queued_command';
  return queued && a.origin?.kind === 'human' ? a.prompt : null;
}

// The messages one log row holds: the owner's turn or the lead's text.
export function rowMessages(row) {
  if (row.isMeta || row.isCompactSummary || row.isSidechain) return [];
  const at = row.timestamp;
  const owner = ownerContent(row);
  if (owner) return [{ who: 'Owner', at, text: blocksText(owner) }];
  if (row.type !== 'assistant' || row.message?.model === '<synthetic>') {
    return [];
  }
  return (row.message?.content ?? []).filter((b) => b.type === 'text')
    .map((b) => ({ who: 'Lead', at, text: cleanBlock(b.text) }));
}

// Streams a JSON Lines file; a half-written last line is skipped.
async function readRows(file, take) {
  const lines = readline.createInterface({
    input: fs.createReadStream(file, 'utf8'), crlfDelay: Infinity,
  });
  const out = [];
  for await (const line of lines) {
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      continue;
    }
    out.push(...take(row).filter((m) => m.text && m.at));
  }
  return out;
}

const gapMessage = (r) => [{
  who: r.who.toLowerCase() === 'owner' ? 'Owner' : 'Lead',
  at: r.at, text: cleanBlock(r.text),
}];

const same = (a, b) => a.who === b.who && a.text.trim() === b.text.trim()
  && Math.abs(Date.parse(a.at) - Date.parse(b.at)) <= TWIN_MS;

const byTime = (a, b) => Date.parse(a.at) - Date.parse(b.at);

// One list in time order; a message logged twice side by side stands once.
export function join(log, gap) {
  const extra = gap.filter((g) => !log.some((m) => same(m, g)));
  return [...extra, ...log].sort(byTime)
    .filter((m, i, all) => i === 0 || !same(all[i - 1], m));
}

const stamp = (at) => new Date(at).toISOString().slice(0, 16)
  .replace('T', ' ');

function toBlock(message, scrub) {
  const body = wrap(scrub(message.text)).split('\n')
    .map((l) => (HEADING.test(l) ? `\\${l}` : l)).join('\n');
  return { who: message.who, when: stamp(message.at), body };
}

// The blocks already in a record file.
export function parseRecord(text) {
  const out = [];
  for (const line of text.split('\n')) {
    const head = HEADING.exec(line);
    if (head) out.push({ who: head[1], when: head[2], lines: [] });
    else out.at(-1)?.lines.push(line);
  }
  return out.map(({ who, when, lines }) => ({
    who, when, body: lines.join('\n').replace(/^\n+|\n+$/g, ''),
  }));
}

// Keeps every message a file already holds, so a day is never rewritten
// shorter: the recovered part and an earlier session's log may be gone.
// A filed block gives way to its fresh twin: the same words, or, where the
// log covers the whole minute, the same sender, minute and place in it.
function keepHeld(old, blocks, logStart) {
  const free = [...blocks];
  const claim = (fits) => {
    const i = free.findIndex(fits);
    if (i >= 0) free.splice(i, 1);
    return i >= 0;
  };
  const key = (x) => `${x.who} ${x.when} ${x.body.replace(/\s+/g, '')}`;
  const changed = old.filter((x) => !claim((b) => key(b) === key(x)));
  const kept = changed.filter((x) => !(x.when > logStart
    && claim((b) => b.who === x.who && b.when === x.when)));
  return [...kept, ...blocks].sort((x, y) => x.when.localeCompare(y.when));
}

function header(day) {
  const [y, m, d] = day.split('-').map(Number);
  const date = `${d} ${MONTHS[m - 1]} ${y}`;
  return `# Chat record: lead session of ${date}\n\n${wrap(
    'The owner\'s messages and the lead\'s replies of this day (UTC), kept '
    + 'so the next lead loses nothing. Tool calls and their output are left '
    + 'out. Email addresses, phone numbers, ids, keys, tokens and local '
    + 'paths are removed because this repository is public. Owner decisions '
    + 'in it are recorded in LEDGER.md; the current state is in HANDOVER.md.',
  )}\n`;
}

const render = (day, blocks) => [header(day), ...blocks.map((b) =>
  `### ${b.who}, ${b.when}Z\n\n${b.body}\n`)].join('\n');

const baseOf = (out) => out
  .replace(/(-\d{4}-\d\d-\d\d(-evening)?)?\.md$/, '');

function writeDay(file, day, blocks, logStart, scrub) {
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const old = parseRecord(before)
    .map((b) => ({ ...b, body: wrap(scrub(b.body)) }));
  const all = keepHeld(old, blocks, logStart);
  const text = render(day, all);
  if (text !== before) fs.writeFileSync(file, text);
  const count = (who) => all.filter((b) => b.who === who).length;
  return { file, owner: count('Owner'), lead: count('Lead'),
    written: text !== before };
}

// A day wholly before the log's first day is a recovered "evening" file,
// unless the day already has a file of its own.
function dayFile(out, day, logStart) {
  const plain = `${baseOf(out)}-${day}.md`;
  const early = day < logStart.slice(0, 10) && !fs.existsSync(plain);
  return early ? `${baseOf(out)}-${day}-evening.md` : plain;
}

// The day files already filed beside <out.md>, as [path, day].
function filed(out) {
  const dir = path.dirname(baseOf(out));
  const stem = `${path.basename(baseOf(out))}-`;
  return fs.readdirSync(dir).filter((f) => f.startsWith(stem)).flatMap((f) => {
    const day = /^(\d{4}-\d\d-\d\d)(-evening)?\.md$/.exec(f.slice(stem.length));
    return day ? [[path.join(dir, f), day[1]]] : [];
  });
}

// Filed days with nothing fresh are written again too, so that a word made
// private later is masked in them.
export function writeRecord(messages, out, logStart, scrub) {
  const days = Map.groupBy(messages.map((m) => toBlock(m, scrub)),
    (b) => b.when.slice(0, 10));
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const jobs = new Map(filed(out).map(([f, day]) => [f, [day, []]]));
  for (const [day, blocks] of days) {
    const file = path.join(path.dirname(baseOf(out)),
      path.basename(dayFile(out, day, logStart)));
    jobs.set(file, [day, blocks]);
  }
  return [...jobs].sort().map(([file, [day, blocks]]) =>
    writeDay(file, day, blocks, logStart, scrub));
}

function parseArgs(argv) {
  const opts = { rest: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const flag = /^--(private|before)$/.exec(argv[i]);
    if (argv[i] === '--no-private') opts.open = true;
    else if (!flag) opts.rest.push(argv[i]);
    else if (argv[i + 1]) opts[flag[1]] = argv[i += 1];
    else throw new Error(`${argv[i]} needs a file`);
  }
  if (opts.rest.length !== 2) {
    throw new Error('use: chat-record.mjs <log.jsonl> <out.md> '
      + '--private words.txt|--no-private [--before gap.jsonl]');
  }
  if (!opts.private && !opts.open) {
    throw new Error('the record is public: give --private words.txt, '
      + 'or --no-private when there is nothing to hide');
  }
  return opts;
}

const readWords = (file) => fs.readFileSync(file, 'utf8').split('\n')
  .map((w) => w.trim()).filter(Boolean);

export async function main(argv) {
  const opts = parseArgs(argv);
  const [log, out] = opts.rest;
  const { scrub, counts } = makeScrubber(
    opts.private ? readWords(opts.private) : []);
  const fromLog = await readRows(log, rowMessages);
  if (!fromLog.length) throw new Error(`no chat found in ${log}`);
  const gap = opts.before ? await readRows(opts.before, gapMessage) : [];
  const logStart = stamp(fromLog.map((m) => m.at).sort()[0]);
  const files = writeRecord(join(fromLog, gap), out, logStart, scrub);
  for (const f of files) {
    console.log(`${f.file}: owner ${f.owner}, lead ${f.lead}`
      + `${f.written ? '' : ' (unchanged)'}`);
  }
  console.log(`removed: ${JSON.stringify(counts)}`);
  return 0;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
