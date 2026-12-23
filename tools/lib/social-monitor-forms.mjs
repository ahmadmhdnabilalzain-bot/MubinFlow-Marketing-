// The other systems on an office's monitors (LEDGER 4zd): plain invented
// forms of four different makers, told apart at a glance by their type,
// colour and density. No brand of anyone's and no real person's data.
import { createRequire } from 'node:module';

const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');

const W = 1600, H = 900;
const xml = (t) => String(t ?? '').replace(/&/g, '&amp;')
  .replace(/</g, '&lt;');
const rect = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" `
  + `width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const text = (x, y, size, fill, s, more = '') => `<text x="${x}" y="${y}" `
  + `font-size="${size}" fill="${fill}" ${more}>${xml(s)}</text>`;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const cells = (rows, i) => [rows[i % rows.length]].flat();
const row = (rows, i) => cells(rows, i).filter(Boolean).join('   ');

// an old grey desktop program: title bar, tabs, sunken fields, a grid
function classic({ title, fields, rows }) {
  return rect(0, 0, W, H, '#d4d0c8') + rect(0, 0, W, 64, '#0a246a')
    + text(24, 44, 34, '#fff', title, 'font-weight="700"')
    + times(5, (i) => rect(20 + i * 190, 84, 180, 56, '#d4d0c8',
      'stroke="#404040" stroke-width="2"') + text(46 + i * 190, 122, 28,
      '#000', ['New', 'Compare', 'Issue', 'Print', 'Close'][i]))
    + times(fields.length, (i) => text(40, 205 + i * 66, 30, '#000',
      fields[i][0]) + rect(330, 175 + i * 66, 520, 46, '#fff',
      'stroke="#404040" stroke-width="3"')
      + text(345, 208 + i * 66, 30, '#000', fields[i][1]))
    + rect(890, 170, 680, 320, '#fff', 'stroke="#404040" stroke-width="3"')
    + times(6, (i) => rect(892, 172 + i * 52, 676, 52,
      i ? (i === 2 ? '#0a246a' : '#fff') : '#d4d0c8', 'stroke="#808080"')
      + text(910, 208 + i * 52, 28, i === 2 ? '#fff' : '#000',
        row(rows, i)))
    + times(9, (i) => rect(20, 520 + i * 40, 1550, 40,
      i % 2 ? '#fff' : '#ece9d8', 'stroke="#808080"')
      + text(36, 550 + i * 40, 26, '#000', row(rows, i + 2)));
}

// a light web app: a violet side bar, round avatars, roomy cards
function cards({ title, rows }) {
  return rect(0, 0, W, H, '#ffffff') + rect(0, 0, 320, H, '#4c2a85')
    + text(40, 82, 46, '#fff', title, 'font-weight="700"')
    + times(7, (i) => rect(32, 140 + i * 82, 256, 56,
      i === 1 ? '#7c52c7' : 'none', 'rx="14"')
      + rect(56, 160 + i * 82, 180 - (i % 3) * 30, 16, '#e9ddff', 'rx="8"'))
    + times(3, (i) => rect(360 + i * 410, 40, 380, 170, '#f3eefc',
      'rx="24"') + text(392 + i * 410, 140, 72, '#4c2a85',
      [128, 37, 12][i], 'font-weight="700"'))
    + times(5, (i) => rect(360, 250 + i * 126, 1200, 106, '#fff',
      'rx="20" stroke="#e4dcf5" stroke-width="3"')
      + `<circle cx="420" cy="${303 + i * 126}" r="30" fill="${
        ['#f2a65a', '#59b39a', '#e56b8a', '#6c8ae4', '#c9a227'][i]}"/>`
      + text(480, 315 + i * 126, 34, '#2a1a4a', row(rows, i))
      + rect(1330, 283 + i * 126, 180, 40, '#e9ddff', 'rx="20"'));
}

// a dense terminal of an older ERP: near black, mono type, green columns
function ledger({ title, rows }) {
  const green = '#7ee787', mono = 'font-family="monospace"';
  return rect(0, 0, W, H, '#07130d') + rect(0, 0, W, 54, '#1f6f43')
    + text(20, 39, 32, '#eaffee', title, `${mono} font-weight="700"`)
    + text(20, 100, 30, '#f2c14e', 'F1 HELP  F2 POST  F3 LEDGER  F4 VAT'
      + '  F9 CLOSE', mono)
    + rect(20, 130, 1560, 44, '#12331f')
    + text(30, 162, 28, green, 'ACCOUNT        NARRATIVE              '
      + 'DEBIT        CREDIT       BALANCE', `${mono} xml:space="preserve"`)
    + times(18, (i) => (i === 6 ? rect(20, 186 + i * 36, 1560, 34, green)
      : '') + text(30, 212 + i * 36, 27, i === 6 ? '#07130d' : green,
      `${4100 + i * 7}.${i % 4}0   ${row(rows, i).padEnd(22).slice(0, 22)
      } ${(1240 + i * 318.5).toFixed(2).padStart(10)}  ${(i % 3 * 905.25)
        .toFixed(2).padStart(10)}  ${(88210 - i * 1207.75).toFixed(2)
        .padStart(12)}`, `${mono} xml:space="preserve"`));
}

// a payroll sheet: an orange band, a lettered grid, many small cells
function sheet({ title, rows }) {
  const serif = 'font-family="serif"';
  return rect(0, 0, W, H, '#fffdf6') + rect(0, 0, W, 96, '#c2571a')
    + text(32, 66, 48, '#fff', title, `${serif} font-weight="700"`)
    + rect(0, 96, W, 50, '#f6ddc4')
    + times(7, (i) => text(150 + i * 210, 130, 28, '#5a2a0c',
      'ABCDEFG'[i], serif))
    + times(20, (i) => rect(0, 146 + i * 38, W, 38, i % 5 === 4
      ? '#fbeadb' : '#fffdf6', 'stroke="#d8c3ae"')
      + text(20, 174 + i * 38, 24, '#8a5a3a', i + 1, serif)
      + text(96, 174 + i * 38, 26, '#2b1a0e', cells(rows, i)[0], serif)
      + times(5, (k) => text(560 + k * 210, 174 + i * 38, 26, '#2b1a0e',
        cells(rows, i)[k + 1] ?? (3000 + (i * 7 + k * 13) % 29 * 250)
          .toLocaleString('en-GB'), serif)))
    + times(7, (i) => rect(80 + i * 210 + (i ? 270 : 0), 96, 2, H - 96,
      '#d8c3ae'));
}

export const STYLES = { classic, cards, ledger, sheet };
const ROWS = ['Example Trading LLC', 'Demo Logistics FZE',
  'Sample Contracting', 'Test Foods Trading', 'Example Clinic LLC'];

/** One invented system's screen. `form`: { style, title, fields?, rows? } */
export function inventedForm({ style = 'classic', title,
  fields = [], rows = [] }) {
  const draw = STYLES[style];
  if (!draw) throw new Error(`no form style "${style}"`);
  const body = draw({ title, fields: fields.slice(0, 5),
    rows: rows.length ? rows : ROWS });
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" `
    + `width="${W}" height="${H}" font-family="sans-serif">${body}</svg>`))
    .png().toBuffer();
}
