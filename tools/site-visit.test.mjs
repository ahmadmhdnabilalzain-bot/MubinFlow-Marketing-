// The visitor's commands against a stand-in machine: each command, what
// is never done (forms, payments, private addresses, turned-away sites)
// and the refusal to record a machine that does not really draw.
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { clickRefusal, IN_FIELD, publicUrl, refusedBy }
  from './lib/visit/agent/guards.mjs';
import { ease, path, reach } from './lib/visit/agent/hands.mjs';
import { lookArgs } from './lib/visit/agent/recorder.mjs';
import { rect, toPage, toScreen } from './lib/visit/agent/screen.mjs';
import { ran, run, standIn } from './lib/visit/standin.mjs';

const moves = (m) => m.log.filter((l) => l[0] === 'xdotool');
const sent = (m, method) => m.log.filter((l) => l[0] === method);
const t = test;

t('open: a public page is opened and named', async () => {
  const m = standIn();
  m.send = async (method, p) => m.log.push([method, p]);
  const r = await run(m, 'open', { url: 'example.com' });
  assert.equal(r.title, 'A site');
  assert.equal(sent(m, 'Page.navigate')[0][1].url, 'https://example.com/');
});

t('open: a site that turns us away is left alone', async () => {
  const m = standIn({ title: 'Just a moment...' });
  const r = await run(m, 'open', { url: 'https://example.com' });
  assert.match(r.refused, /left alone/);
  assert.equal(sent(m, 'Page.navigate').at(-1)[1].url, 'about:blank');
  assert.match(refusedBy({ status: 403, title: 'x' }), /403/);
  assert.equal(refusedBy({ status: 200, title: 'Home' }), '');
});

test('open: only public web addresses', () => {
  for (const u of ['http://localhost', 'http://127.0.0.1:9222',
    'http://10.0.0.1', 'http://192.168.1.1', 'http://172.20.0.1',
    'http://x.internal', 'http://[::1]', 'file:///etc/passwd']) {
    assert.throws(() => publicUrl(u), u);
  }
  assert.equal(publicUrl('igloo.inc'), 'https://igloo.inc/');
  assert.equal(publicUrl('https://172.66.0.1/'), 'https://172.66.0.1/');
});

t('look: a picture of the page, at the width points are given in',
  async () => {
    const m = standIn();
    const r = await run(m, 'look');
    assert.deepEqual(r, { picture: 'look-001.jpg', width: 1280 });
    assert.ok(ran(m, 'ffmpeg')[0].includes('scale=1280:-2'));
    assert.equal((await run(m, 'look', { full: true })).width, 2560);
    const phone = lookArgs('phone', 390, 'f').join(' ');
    assert.match(phone, /-draw_mouse 0 /);
  });

test('points of the picture become screen and page points', () => {
  assert.deepEqual(toScreen('desktop', 640, 360), { x: 1280, y: 720 });
  assert.deepEqual(toPage('desktop', 640, 360), { x: 960, y: 540 });
  assert.deepEqual(rect('desktop'), { w: 2560, h: 1440 });
  assert.deepEqual(rect('desktop1080'), { w: 1920, h: 1080 });
  assert.deepEqual(toPage('phone', 195, 422), { x: 195, y: 422 });
});

t('move: an eased path of the real pointer', async () => {
  const m = standIn();
  await run(m, 'move', { x: 640, y: 360 });
  const args = moves(m)[0];
  assert.equal(args[1], 'mousemove');
  assert.deepEqual(args.slice(-4, -1), ['1280', '720', 'sleep']);
  assert.ok(ease(0.1) < 0.1 && ease(0.9) > 0.9 && ease(1) === 1);
  const p = path({ x: 0, y: 0 }, { x: 100, y: 0 }, 160);
  assert.equal(p.length, 10);
  assert.ok(reach({ x: 0, y: 0 }, { x: 3000, y: 0 }) <= 1200);
  await assert.rejects(run(standIn(), 'move', { x: 'a', y: 1 }));
  const ph = standIn();
  ph.mode = 'phone';
  await assert.rejects(run(ph, 'move', { x: 1, y: 1 }), /no pointer/);
});

t('hover: moves and rests', async () => {
  const m = standIn();
  await run(m, 'hover', { x: 10, y: 10 });
  assert.ok(m.clock() >= 900);
});

t('click: presses the real button, or taps on a phone', async () => {
  const m = standIn();
  await run(m, 'click', { x: 10, y: 10 });
  assert.deepEqual(moves(m).map((a) => a[1]),
    ['mousemove', 'mousedown', 'mouseup']);
  const ph = standIn();
  ph.mode = 'phone';
  await run(ph, 'click', { x: 10, y: 10 });
  assert.equal(sent(ph, 'Input.dispatchTouchEvent').length, 2);
});

t('press: holds, and both refuse to send or pay', async () => {
  const m = standIn();
  await run(m, 'press', { x: 1, y: 1, ms: 700 });
  assert.ok(m.clock() >= 700);
  const no = standIn({ refusal: 'it sends a form' });
  for (const c of ['click', 'press']) {
    await assert.rejects(run(no, c, { x: 1, y: 1 }), /sends a form/);
  }
  assert.equal(moves(no).length, 0);
});

/** Runs the page's own check against a stand-in element. */
function inPage(js, el) {
  return vm.runInNewContext(js, { document: {
    elementFromPoint: () => el, activeElement: el } });
}
const button = (over) => {
  const a = { tagName: 'BUTTON', type: null, form: null, text: '',
    ...over };
  const el = { tagName: a.tagName, innerText: a.text, value: '',
    getAttribute: () => a.type, closest: (q) => (q === 'form' ? a.form
      : el), matches: () => a.tagName === 'INPUT', isContentEditable: false };
  return el;
};

test('the page check: forms, uploads and payments are not clicked', () => {
  const why = (o) => inPage(clickRefusal(1, 1), button(o));
  assert.equal(why({ form: {} }), 'it sends a form');
  assert.equal(why({ form: {}, type: 'submit' }), 'it sends a form');
  assert.equal(why({ type: 'file', tagName: 'INPUT' }),
    'it opens a file upload');
  assert.equal(why({ text: 'Pay now' }), 'it sends or pays');
  assert.equal(why({ text: 'Place your order' }), 'it sends or pays');
  assert.equal(why({ text: 'Add to basket' }), '');
  assert.equal(why({ form: {}, type: 'button' }), '');
  assert.equal(inPage(IN_FIELD, button({ tagName: 'INPUT' })), true);
  assert.equal(inPage(IN_FIELD, button({ form: {} })), true);
  assert.equal(inPage(IN_FIELD, button({})), false);
});

t('drag: down, along and up', async () => {
  const m = standIn();
  await run(m, 'drag', { x: 1, y: 1, x2: 100, y2: 1 });
  assert.deepEqual(moves(m).map((a) => a[1]),
    ['mousemove', 'mousedown', 'mousemove', 'mouseup']);
  const ph = standIn();
  ph.mode = 'phone';
  await run(ph, 'drag', { x: 1, y: 500, x2: 1, y2: 100, ms: 64 });
  assert.equal(sent(ph, 'Input.dispatchTouchEvent').at(-1)[1].type,
    'touchEnd');
});

t('wheel: one eased turn that adds up to the distance', async () => {
  const m = standIn();
  const r = await run(m, 'wheel', { dy: 200 });
  const turns = sent(m, 'Input.dispatchMouseEvent').map((a) => a[1].deltaY);
  assert.equal(r.scrolled, 300);
  assert.ok(Math.abs(turns.reduce((a, b) => a + b) - 300) < 0.001);
  assert.ok(turns[0] < turns[Math.floor(turns.length / 2)]);
});

test('wheel on a phone is flicks and leaves nothing picked', async () => {
  const m = standIn();
  m.mode = 'phone';
  const seen = [];
  const base = m.evaluate;
  m.evaluate = async (js) => { seen.push(js); return base(js); };
  await run(m, 'wheel', { dy: 1400 });
  const starts = sent(m, 'Input.dispatchTouchEvent')
    .filter((a) => a[1].type === 'touchStart');
  assert.equal(starts.length, 3);
  assert.ok(seen.some((js) => js.includes('removeAllRanges')));
});
