// The three deliverables, drawn flat on a 2D canvas in four tones.
// targets.js turns the lit pixels into particle positions.
export const TONE = {
  dim: '#3a4552', mid: '#8b97a3', paper: '#f4f6f8', mint: '#4fbfa3',
};

function rr(g, x, y, w, h, r) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
}
function fill(g, c, x, y, w, h, r = 0) {
  g.fillStyle = c; rr(g, x, y, w, h, r); g.fill();
}
function line(g, c, x, y, w, h = 8) { fill(g, c, x, y, w, h, h / 2); }
function ring(g, c, x, y, r, lw) {
  g.strokeStyle = c; g.lineWidth = lw;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
}
function disc(g, c, x, y, r) {
  g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
function card(g, w, h) {
  fill(g, TONE.dim, 0, 0, w, h, 26);
  g.strokeStyle = TONE.paper; g.lineWidth = 7; rr(g, 4, 4, w - 8, h - 8, 24);
  g.stroke();
}

function post(g) {
  card(g, 400, 500);
  disc(g, TONE.mint, 52, 52, 22);
  line(g, TONE.paper, 88, 40, 130, 12); line(g, TONE.mid, 88, 62, 80, 8);
  fill(g, TONE.mid, 30, 100, 340, 210, 14);
  disc(g, TONE.mint, 285, 160, 28);
  const hs = [90, 140, 70, 120, 170, 100, 60, 110];
  hs.forEach((h, i) => fill(g, TONE.paper, 40 + i * 41, 300 - h, 32, h));
  line(g, TONE.paper, 30, 338, 300, 16); line(g, TONE.paper, 30, 366, 210, 16);
  line(g, TONE.mid, 30, 400, 340, 8); line(g, TONE.mid, 30, 418, 260, 8);
  ring(g, TONE.paper, 48, 460, 13, 5); ring(g, TONE.paper, 92, 460, 13, 5);
  fill(g, TONE.mint, 262, 442, 108, 36, 18);
}

function ad(g) {
  card(g, 560, 320);
  line(g, TONE.paper, 36, 44, 250, 22); line(g, TONE.paper, 36, 78, 190, 22);
  line(g, TONE.mid, 36, 120, 270, 9); line(g, TONE.mid, 36, 138, 210, 9);
  fill(g, TONE.mint, 36, 176, 150, 48, 24);
  fill(g, TONE.dim, 62, 196, 98, 8, 4);
  ring(g, TONE.paper, 430, 120, 86, 7); ring(g, TONE.mint, 430, 120, 56, 9);
  disc(g, TONE.paper, 430, 120, 22);
  fill(g, TONE.mid, 36, 248, 200, 40, 20); line(g, TONE.dim, 54, 264, 120, 8);
  fill(g, TONE.mid, 262, 248, 200, 40, 20);
  line(g, TONE.dim, 280, 264, 150, 8);
  disc(g, TONE.mint, 500, 268, 10);
}

function logo(g) {
  card(g, 400, 400);
  ring(g, TONE.paper, 200, 150, 84, 9);
  g.save(); g.translate(200, 150); g.rotate(Math.PI / 4);
  g.strokeStyle = TONE.mint; g.lineWidth = 9; g.strokeRect(-42, -42, 84, 84);
  g.restore();
  [[200, 66], [284, 150], [200, 234], [116, 150]].forEach(
    ([x, y]) => disc(g, TONE.paper, x, y, 9));
  line(g, TONE.paper, 110, 262, 180, 16); line(g, TONE.mid, 140, 292, 120, 8);
  fill(g, TONE.mid, 218, 316, 150, 62, 8);
  line(g, TONE.dim, 232, 332, 80, 7); line(g, TONE.dim, 232, 348, 54, 7);
  ring(g, TONE.mint, 84, 346, 36, 6); ring(g, TONE.mint, 84, 346, 24, 4);
  disc(g, TONE.mint, 84, 346, 7);
}

export const CARDS = [
  { id: 'post', w: 400, h: 500, W: 3.7, draw: post },
  { id: 'ad', w: 560, h: 320, W: 5.4, draw: ad },
  { id: 'logo', w: 400, h: 400, W: 3.7, draw: logo },
];
