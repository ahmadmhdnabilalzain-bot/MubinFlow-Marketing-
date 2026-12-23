// Drawn sample pictures (arches, dunes, windows and light), so the
// blocks are judged over something with depth and no one's photograph.
const HUES = [[214, 30], [28, 34], [168, 24], [250, 18], [12, 36],
  [196, 32], [42, 30], [330, 14]];

export function picture(i) {
  const [h, s] = HUES[i % HUES.length];
  const c = (l, turn = 0) => `hsl(${(h + turn) % 360} ${s}% ${l}%)`;
  const x = 180 + (i * 97) % 440;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" '
    + 'width="800" height="1000" preserveAspectRatio="xMidYMid slice">'
    + `<defs><radialGradient id="s" cx="${x / 800}" cy=".22" r=".9">`
    + `<stop offset="0" stop-color="${c(86, 20)}"/>`
    + `<stop offset=".55" stop-color="${c(52)}"/>`
    + `<stop offset="1" stop-color="${c(20, -20)}"/></radialGradient></defs>`
    + '<rect width="800" height="1000" fill="url(#s)"/>'
    + `<path d="M${x - 170} 760V430a170 170 0 0 1 340 0v330Z" `
    + `fill="${c(16)}" opacity=".78"/>`
    + `<path d="M${x - 110} 760V450a110 110 0 0 1 220 0v310Z" `
    + `fill="${c(78, 24)}" opacity=".85"/>`
    + `<path d="M0 760Q${x} 660 800 790V1000H0Z" fill="${c(34, -10)}"/>`
    + `<path d="M0 860Q${800 - x} 780 800 900V1000H0Z" fill="${c(24)}"/>`
    + `<circle cx="${800 - x}" cy="200" r="54" fill="${c(92, 30)}"/></svg>`;
}
