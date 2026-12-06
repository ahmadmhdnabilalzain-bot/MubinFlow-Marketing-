// Sample scene: Rimal Roastery's orders screen, filmed up close.
// Beats: 0.0 words land; 1.5 titles leave; 1.6 camera pushes in on
// the counter; 2.4 a card settles in; 2.9 camera travels to it.
const K = window.StudioKit;
window.VIDEO = { w: 1920, h: 1080, duration: 4, fps: 30 };

const rows = [['#2041', 'Ethiopia Guji, 1 kg', 'Packed', 1],
  ['#2042', 'House blend, 500 g', 'Packed', 1],
  ['#2043', 'Colombia Huila, 250 g', 'Roasting', 0],
  ['#2044', 'Cold brew kit', 'Roasting', 0]];
document.getElementById('rows').innerHTML = rows.map((r) =>
  `<div class="row"><span class="id">${r[0]}</span>`
  + `<span class="what">${r[1]}</span>`
  + `<span class="chip${r[3] ? ' ok' : ''}">${r[2]}</span></div>`).join('');

const en = K.wrapWords(document.getElementById('en'));
const ar = K.wrapWords(document.getElementById('ar'));
const enAt = K.wordStarts(en.length, { each: 0.12 }).map((s) => s + 0.1);
const arAt = K.wordStarts(ar.length, { each: 0.14 }).map((s) => s + 0.5);

const cam = K.camera({ x: 960, y: 540, zoom: 1 }, [
  { at: 1.6, to: { x: 700, y: 520, zoom: 1.9 }, w: 9, z: 0.97 },
  { at: 2.9, to: { x: 1250, y: 560, zoom: 1.5 }, w: 8, z: 0.97 }]);

function word(el, start, t) {
  const p = K.spring(t - start, 16, 0.9);
  el.style.opacity = String(Math.min(1, p * 1.4));
  el.style.transform = `translateY(${(1 - p) * 28}px)`;
}

window.seek = function (t, meta) {
  en.forEach((el, i) => word(el, enAt[i], t));
  ar.forEach((el, i) => word(el, arAt[i], t));
  document.getElementById('titles').style.opacity =
    String(1 - K.seg(t, 1.5, 1.9));
  // A number is read at the frame time, never blurred across digits.
  const ct = meta ? meta.frameTime : t;
  const n = Math.round(126 * K.ease(K.seg(ct, 0.2, 2.4)));
  document.getElementById('count').textContent = String(n);
  const c = K.spring(t - 2.4, 15, 0.5);
  const card = document.getElementById('card');
  card.style.opacity = String(K.seg(t, 2.4, 2.55));
  card.style.transform = `translateX(${(1 - c) * 420}px)`;
  cam.apply(document.getElementById('cam'), t, { w: 1920, h: 1080 });
};
window.seek(0);
