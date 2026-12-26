// The refused build in a whole-site build: each page's task gets its own
// refused page only, what pages share goes once, the pictures are of the
// refused build and never "the look to keep". Stand-in pictures, USD 0.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pageTask, systemTask } from './lib/site-build/design.mjs';
import { refusedPage } from './lib/site-build/refused.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'size-'));
const put = (dir, f, text) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
  fs.writeFileSync(path.join(dir, f), text);
};
const STYLE = `<style>.shared { color: red }${' x{}'.repeat(500)}</style>`;
const PAGES = ['', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'];
const at = (lang, p) => `${lang}/${p ? `${p}/` : ''}index.html`;
const html = (lang, p) => `<!doctype html><head>${STYLE}</head><header>`
  + `NAV-${lang}</header><main>BODY-${lang}-${p || 'home'} ${'w '.repeat(900)
  }</main><footer>FOOT-${lang}</footer>`;
const shots = async (url) => [{ name: `${new URL(url).pathname
  .replace(/\W+/g, '-')}.png`, bytes: Buffer.from('p'), url }];

function site() {
  const dir = tmp();
  for (const lang of ['en', 'ar']) {
    for (const p of PAGES) put(dir, at(lang, p), html(lang, p));
  }
  put(dir, 'index.html', '<meta http-equiv="refresh" content="0; url=/en/">');
  put(dir, 'site.css', '.from-file{}');
  return dir;
}
const pages = PAGES.map((p) => ({ key: p || 'home', name: p || 'Home',
  purpose: 'x', action: 'call', files: { en: at('en', p), ar: at('ar', p) },
  doc: { en: { lead: [{ k: 'p', t: 'hi' }], sections: [] } } }));
const base = { conceptText: 'C', pages, board: [], screenIds: [],
  system: '{}', filed: {} };
const count = (s, x) => s.split(x).length - 1;

test('12 pages: a page task carries its own page, shared parts go once',
  async () => {
    const dir = site();
    const refused = await refusedPage(dir, { shots, finding: 'Too small.' });
    const c = { ...base, refused };
    const system = systemTask(c);
    assert.equal(count(system, '.shared {'), 1);
    assert.equal(count(system, 'NAV-en'), 1);
    assert.match(system, /\.from-file/);
    assert.doesNotMatch(system, /BODY-/);
    for (const page of pages) {
      const task = pageTask(c, page);
      const own = [page.files.en, page.files.ar].map((f) =>
        fs.readFileSync(path.join(dir, f), 'utf8').length);
      assert.ok(task.length - pageTask(base, page).length
        < own[0] + own[1] + 600, `page ${page.key} carries too much`);
      assert.equal(count(task, 'BODY-'), 2);
      assert.equal(count(task, '.shared {'), 0);
    }
    assert.ok(system.length - systemTask(base).length < 2 * STYLE.length);
  });

test('a finding that names pages: only they get refused source, and they '
  + 'are pictured with every language\'s home', async () => {
  const refused = await refusedPage(site(),
    { shots, finding: 'The en/c/index.html heading is wrong.' });
  const by = (key) => pages.find((p) => p.key === key);
  assert.match(pageTask({ ...base, refused }, by('c')), /BODY-en-c/);
  assert.doesNotMatch(pageTask({ ...base, refused }, by('d')), /BODY-/);
  const seen = refused.files.map((f) => new URL(f.url).pathname);
  assert.deepEqual(seen.sort(), ['/ar/', '/en/', '/en/c/']);
});

test('the pictures are the refused build, not the look to keep', async () => {
  const refused = await refusedPage(site(), { shots, finding: '' });
  const system = systemTask({ ...base, refused });
  assert.match(system, /refused build, to be changed as ruled; not a look/);
  assert.match(refused.note, /BODY-en-k/);
});

test('pictures are of the served page: a root asset loads, and one that '
  + 'does not load leaves no picture', async () => {
  const dir = tmp();
  put(dir, 'en/index.html', '<link rel="stylesheet" href="/assets/a.css">'
    + '<h1>served</h1>');
  put(dir, 'assets/a.css', 'h1 { color: red }');
  const ok = await refusedPage(dir);
  assert.ok(ok.files.length >= 2, ok.note);
  fs.rmSync(path.join(dir, 'assets'), { recursive: true });
  const broken = await refusedPage(dir);
  assert.deepEqual(broken.files, []);
  assert.match(broken.note, /\/assets\/a\.css did not load/);
  assert.doesNotMatch(broken.note, /no page was built/);
});
