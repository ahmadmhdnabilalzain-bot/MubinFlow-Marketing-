// A stand-in page of Marsa Roasters (fictional, Dubai) that places the
// markup blocks, written the way the maker is told to write them: the
// client's own words as the fallback of each mount (R2B proof only).
const m = (id, props, inner, style = '') => `<div data-mf-block="${id}"${
  props ? ` data-mf-props='${JSON.stringify(props)}'` : ''}${
  style ? ` style="${style}"` : ''}>${inner}</div>`;

export const PICTURE = 'marsa-roasters-copper-coffee-bean.png';

export const BLOCKS = [
  m('text-preset', { text: 'Roasted every Thursday', preset: 'rise-in' },
    'Roasted every Thursday'),
  m('ui-motion-piece', { id: 'loader-bar' }, '<p>Confirming your seat</p>'),
  m('ui-motion-piece', { id: 'glow-card' }, '<h3>Thursday roast</h3>'
    + '<p>Ethiopia Guji, medium, ships Saturday</p>'),
  m('ui-motion-piece', { id: 'chart-bars' }, '<p>Bags sold this week</p>'
    + '<ul><li data-value="35">Sat</li><li data-value="60">Sun</li>'
    + '<li data-value="45">Mon</li><li data-value="85">Tue</li></ul>'),
  m('ui-micro-switch', {}, '<label><input type="checkbox" checked> '
    + 'Email me when Thursday\'s roast ships</label>'),
  m('ui-micro-checkbox', {}, '<label><input type="checkbox"> I accept the '
    + 'subscription terms</label>'),
  m('ui-micro-range', {}, '<label>Bags per month <input type="range" '
    + 'min="0" max="50" step="5" value="10"></label>'),
  m('ui-micro-stepper', {}, '<label>Cupping seats <input type="number" '
    + 'min="1" max="8" value="2"></label>'),
  m('ui-micro-input', {}, '<label>Mobile number</label><input type="tel" '
    + 'value="+971 50 123 4567"><small>UAE number for delivery</small>'),
  m('ui-micro-selector', {}, '<label>Roast</label><select><option '
    + 'value="light">Light</option><option value="medium" selected>Medium'
    + '</option><option value="dark">Dark</option></select>'),
  m('ui-micro-tooltip', {}, '<button>Why Thursday?</button><span>Beans '
    + 'rest two days after roasting, so Thursday ships Saturday.</span>'),
  m('ui-micro-pagination', {}, '<nav><a>1</a><a aria-current="page">2</a>'
    + '<a>3</a><a>4</a></nav>'),
  m('ui-micro-breadcrumb', {}, '<nav><ol><li><a href="/">Home</a></li>'
    + '<li><a href="/beans">Beans</a></li><li>Ethiopia Guji</li></ol></nav>'),
  m('ui-micro-accordion', {}, '<details open><summary>When do you roast?'
    + '</summary>Every Thursday morning.</details><details><summary>Do you '
    + 'ship to Abu Dhabi?</summary>Yes, next day.</details>'),
  m('ui-micro-modal', {}, '<button>Book a cupping</button><h2>Saturday '
    + 'cupping</h2><p>Your seat at Al Quoz is held for 15 minutes.</p>'
    + '<button>Hold my seat</button>'),
  m('layer-stack', { width: 1200, height: 630, layers: [
    { id: 'ground', kind: 'solid', colour: '#1f1a17', blend: 'normal',
      opacity: 1 },
    { id: 'bean', kind: 'image', colour: '#10151c', blend: 'screen',
      opacity: 0.9 },
    { id: 'tag', kind: 'text', colour: '#f2e8dc', blend: 'normal',
      opacity: 1 }] },
  `<img src="${PICTURE}" alt="A copper coffee bean"><p>Single origin, `
    + 'roasted Thursday</p>', 'max-width:600px'),
];

// the bake blocks, with the order's own files as their sources
export const BAKE_BLOCKS = [
  m('stylise-picture', { effect: 'guilloche' }, `<img src="assets/${
    PICTURE}" alt="A copper coffee bean from the Thursday roast">`),
  m('video-fx-clip', { preset: 'vhs', input: 'assets/roast.mp4' },
    '<p>The Thursday roast, as the roastery filmed it</p>'),
  m('mockup-screen-clip', { device: 'phone-duo', recording:
    'assets/app.mp4' }, '<p>The Marsa Roasters subscription app</p>'),
];

export const page = (blocks = BLOCKS) => `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Marsa Roasters</title><style>body{font:16px/1.5 system-ui;margin:0;
padding:16px;background:#f2e8dc;color:#1f1a17}section{margin:0 0 24px}
img{max-width:100%;height:auto}
</style></head><body><h1>Marsa Roasters</h1>
${blocks.map((b) => `<section>${b}</section>`).join('\n')}
</body></html>`;
