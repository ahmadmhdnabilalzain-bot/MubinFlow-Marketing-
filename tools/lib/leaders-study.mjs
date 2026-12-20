// Read each leader's home page and record its first-screen text (4qn).
// Text only: nothing but the parsed words is kept.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFirstScreen } from './leaders-parse.mjs';

const TOOLS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const WALL = /sign-in wall|access denied|status 40[13]/i;

const BLOCK = new RegExp(['technical difficult|access denied|forbidden|',
  'captcha|are you a robot|verify you are human|unusual traffic'].join(''),
'i');

export const siteOf = (u) => u.replace(/^https?:\/\//, '')
  .replace(/^www\./, '').replace(/\/.*$/, '');
export const urlOf = (s) => (/^https?:/.test(s) ? s : `https://www.${s}/`);

export function readPage(url, mode = 'web') {
  const [script, ...args] = mode === 'web'
    ? ['web.mjs', 'read', url, '--render', '--no-cache']
    : ['render-text.mjs', url, '--wait', '3000'];
  const r = spawnSync(process.execPath, ['--no-warnings',
    path.join(TOOLS, script), ...args], { encoding: 'utf8',
    timeout: 120000, maxBuffer: 20 << 20 });
  return { text: r.stdout || '', err: r.stderr || '', code: r.status };
}

export function refusal(text) {
  const head = text.split('\n').filter((l) => l.startsWith('>')).join(' ');
  if (WALL.test(head)) return head.replace(/^.*note: /, '').slice(0, 120);
  if (/^Access Denied/m.test(text)) return 'access denied';
  const body = text.split('\n').filter((l) => !l.startsWith('>')
    && l.trim().length).join(' ');
  if (body.length < 800 && BLOCK.test(body)) return 'block page';
  return body.length < 120 ? 'page text too short to read' : '';
}

export function studyText(site, text, date, how = 'web-read') {
  const why = refusal(text);
  const base = { site, url: urlOf(site), studiedOn: date };
  if (why) return { ...base, refused: true, reason: why };
  return { ...base, how, ...parseFirstScreen(text) };
}

export function studySite(site, date, read = readPage) {
  const first = studyText(site, read(urlOf(site), 'web').text, date);
  if (!first.refused) return first;
  const alt = studyText(site, read(urlOf(site), 'render').text, date,
    'rendered-text');
  return alt.refused ? first : alt;
}

export function studyAll(sites, spare, date, want, read) {
  const done = [];
  const queue = [...sites];
  const spares = [...spare];
  while (queue.length) {
    const s = studySite(queue.shift(), date, read);
    done.push(s);
    const ok = done.filter((d) => !d.refused).length;
    const pending = queue.length;
    if (s.refused && spares.length && ok + pending < want) {
      queue.push(spares.shift());
      s.replacedBy = queue[queue.length - 1];
    }
  }
  return done;
}

// Pages already read today can be reused: <dir>/<site without .com>.md
export function cachedReader(dir, live = readPage) {
  return (url, mode) => {
    const stem = path.join(dir, siteOf(url).replace(/\.[a-z]+$/, ''));
    const f = `${stem}.${mode === 'web' ? 'md' : 'txt'}`;
    return fs.existsSync(f) ? { text: fs.readFileSync(f, 'utf8') }
      : live(url, mode);
  };
}
