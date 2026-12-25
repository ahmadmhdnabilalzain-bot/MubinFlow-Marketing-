// The rest of the proof pages (see fixtures.mjs).
import { page } from './fixtures-page.mjs';

const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const box = (css, body = 'Words') => `<div style="${css}">${body}</div>`;
const AR = 'نرمم أفنية البيوت القديمة بالحجر واحدا واحدا وبالأيدي';
const ar = 'lang="ar" dir="rtl"';
const svg = (w, s) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24">`
  + `<path d="M2 2h20" stroke="#14211c" stroke-width="${s}"/></svg>`;
const PX = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" '
  + "width='100' height='50'><rect width='100' height='50'/></svg>";
const img = (w, h, extra = '') => `<img src="${PX.replace(/"/g, "'")}" `
  + `style="width:${w}px;height:${h}px;${extra}" alt="a">`;
const anim = (name, frames, extra = '') => `@keyframes ${name}{${frames}}`
  + `.${name}{animation:${name} 2s ${extra}}`;

const pic = '<img alt="a" width="200" height="100" src="data:image/'
  + 'svg+xml,<svg xmlns=%27http://www.w3.org/2000/svg%27/>">';
const tile = (t) => `<div>${t}</div>`;
const TILE = '.g{display:flex;gap:8px}.g div{background:#d9d3c5;width:200px;'
  + 'height:120px}';

const NEXT = '<p><a href="tel:+971501234567">Call +971 50 123 4567</a></p>';

export const MORE = {
  C40: { bad: page(many(6, () => '<div class="k">Box of words</div>')
    + '<a class="k" href="#x">Go</a>', '.k{margin:12px;padding:16px;width:'
    + '200px;height:60px;display:block;border-radius:16px;box-shadow:0 2px '
    + '9px #0002}'), good: page(many(6, (i) => `<div class="k" style="
    border-radius:${i}px">Box</div>`), '.k{margin:12px;height:60px}') },
  C41: { bad: page(box('margin:60px;width:200px;height:100px;box-shadow:0 '
    + '12px 30px rgba(0,0,0,.7)')), good: page(box('margin:60px;width:200px;'
    + 'height:100px;box-shadow:0 12px 30px rgba(20,33,28,.08)')) },
  C43: { bad: page(many(10, () => box('border:1px solid #999;margin:8px;'
    + 'width:300px;height:44px'))), good: page(many(10, () =>
    box('margin:8px;width:300px;height:44px'))) },
  C50: { bad: page(img(600, 100)), good: page(img(100, 50)) },
  C56: { bad: page('<img src="nope.png" style="width:200px;height:100px" '
    + 'alt="x">'), good: page(img(100, 50)) },
  C58: { bad: page(box('width:400px;height:400px;border-radius:50%;'
    + 'filter:blur(40px);background:#c85', '')), good: page(img(100, 50)) },
  C64: { bad: page(svg(24, 1) + svg(24, 3)), good: page(svg(24, 1)
    + svg(24, 1)) },
  C65: { bad: page('<p>Fast delivery 🚀 today</p>'),
    good: page('<p>Fast delivery today</p>') },
  C66: { bad: page(box('width:56px;height:56px;background:#dbe9ff;'
    + 'border-radius:12px;padding:0;margin:20px', svg(28, 1))),
  good: page(box('width:56px;height:56px;margin:20px', svg(28, 1))) },
  C71: { bad: page(svg(400, 1)), good: page(svg(24, 1)) },
  C72: { bad: page(many(6, () => '<p class="up">A part of words</p>'),
    anim('up', 'from{opacity:0;transform:translateY(30px)}to{opacity:1;'
      + 'transform:none}', 'both')), good: page(many(6, (i) =>
    `<p class="u${i % 2}">A part of words</p>`), `${anim('u0', 'from{'
    + 'opacity:0;transform:translateY(30px)}to{opacity:1}', 'both')}${
    anim('u1', 'from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}',
      'both')}`) },
  C73: { bad: page('<p class="pulse">Press me</p>', anim('pulse',
    '50%{transform:scale(1.1)}', 'infinite')), good: page('<p class="calm">'
    + 'Words</p>', anim('calm', '50%{opacity:.8}', 'infinite')) },
  C75: { bad: page('<div class="run">Logos run past here</div>', anim('run',
    'to{transform:translateX(-50%)}', 'linear infinite')),
  good: page('<p>Three clients, still.</p>') },
  C77: { bad: page('<p id="n">0</p><script>let n=0;setInterval(()=>{'
    + 'document.getElementById("n").textContent=String(n+=17)},100)</script>'),
  good: page('<p>Figure: 170</p>') },
  C78: { bad: page('<div style="overflow:hidden;width:400px"><div id="s" '
    + 'style="width:1600px">Slides of words</div></div><script>let x=0;'
    + 'setInterval(()=>{x-=200;document.getElementById("s").style.marginLeft='
    + 'x+"px"},300)</script>'), good: page('<p>Slides stepped by hand</p>') },
  C80: { bad: page('<div id="a" style="height:0"></div>' + many(8, () =>
    '<p>Words that will be pushed down the page</p>') + '<script>'
    + 'setTimeout(()=>{document.getElementById("a").style.height="600px"},300)'
    + '</script>'), good: page('<p>Words that stay put</p>') },
  C81: { bad: page(box('cursor:none;width:100vw;height:200px')),
    good: page(box('cursor:pointer;width:100vw;height:200px')) },
  C82: { bad: page('<p>Words</p><script>addEventListener("wheel",(e)=>'
    + 'e.preventDefault(),{passive:false})</script>'),
  good: page('<p>Words</p><script>addEventListener("scroll",()=>{})'
    + '</script>') },
  C84: { bad: page(many(8, () => '<span class="t">Award</span> '),
    '.t{display:inline-block;border:1px solid #777;border-radius:99px;'
    + 'padding:2px 10px;margin:4px}'), good: page('<p>Award 2025, one.</p>') },
  C85: { bad: page('<p>★★★★★ loved it</p>'), good: page('<p>Loved it.</p>') },
  C87: { bad: page(box('display:flex;gap:20px', many(5, () =>
    img(80, 40, 'filter:grayscale(1)')))), good: page(box('display:flex;'
    + 'gap:20px', many(2, () => img(80, 40)))) },
  C88: { bad: page(box('position:fixed;bottom:0;left:0;width:100%;height:'
    + '220px;background:#333;color:#fff', 'We use cookies')), good: page(box(
    'position:fixed;bottom:0;left:0;width:100%;height:40px', 'Cookies')) },
  C89: { bad: page(box('position:fixed;right:16px;bottom:16px;width:56px;'
    + 'height:56px;border-radius:50%;background:#1a7', '')),
  good: page('<p>Contact us by phone.</p>') },
  C90: { bad: page('<form><input type="text" aria-label="n"></form>'),
    good: page('<form><input type="text" aria-label="n"></form>',
      'input{appearance:none;border:1px solid #777;border-radius:6px;'
      + 'font:inherit;padding:12px}') },
  C92: { bad: page('<h1>Design. Build. Grow.</h1>'),
    good: page('<h1>We restore stone courtyards.</h1>') },
  C93: { bad: page(many(4, () => '<h2>Old <span style="color:#a8401f">stone'
    + '</span> houses</h2>')), good: page('<h2>Old <span style="color:#a8401f">'
    + 'stone</span></h2><h2>Our work</h2><h2>Visit</h2><h2>Ask</h2>') },
  C94: { bad: page('<h2>Our Stone Work</h2><h2>How We Restore Homes</h2>'
    + '<h2>Visit The Workshop Today</h2>'), good: page('<h2>Our stone work'
    + '</h2><h2>How we restore homes</h2><h2>Visit the workshop today</h2>') },
  C95: { w: 390, bad: page(box('width:700px', 'Wide words')),
    good: page('<p>Words that fit the phone</p>') },
  C96: { w: 390, bad: page(many(5,
    (i) => `<a class="b" href="#x">Act ${i}</a>`),
    '.b{display:block;width:300px;height:44px;margin:8px;background:#14211c;'
    + 'color:#fff}'), good: page('<a href="#x" style="display:block;width:'
    + '300px;height:44px;background:#14211c;color:#fff">One action</a>') },
  C101: { bad: page(`<p style="font-family:Inter">${AR}</p>`, '', ar),
    good: page(`<p style="font-family:'IBM Plex Sans Arabic'">${AR}</p>`, '',
      ar) },
  C102: { bad: page(`<p class="a" style="letter-spacing:3px">${AR}</p>`,
    ".a{font-family:'IBM Plex Sans Arabic'}", ar), good: page(
    `<p class="a">${AR}</p>`, ".a{font-family:'IBM Plex Sans Arabic'}", ar) },
  C103: { bad: page(`<p style="line-height:1.1">${AR}</p>`, '', ar),
    good: page(`<p style="line-height:1.8">${AR}</p>`, '', ar) },
  C104: { bad: page(`<p>${AR}</p>`, '', 'lang="ar" dir="ltr"'),
    good: page(`<p>${AR}</p>`, '', ar) },
  C106: { bad: page(`<p>${AR} 2025 و ٢٠٢٥</p>`, '', ar),
    good: page(`<p>${AR} 2025</p>`, '', ar) },
  C124: { bad: page(many(2, () => pic)), good: page(pic) },
  C125: { bad: page('<a href="#">Call us</a>'),
    good: page('<a href="#x">Call us</a>') },
  C126: { bad: page('<button>Send</button>', 'button:focus{outline:none}'),
    good: page('<button>Send</button>') },
  C127: { bad: page('<h1>Stone courtyards</h1><p style="margin-top:-90px">'
    + 'These words sit on the headline above them</p>'),
  good: page('<h1>Stone</h1><p>These words sit below</p>') },
  C128: { bad: page('<p>Hero image 1200 px stand-in</p>'),
    good: page('<p>Courtyards restored by hand.</p>') },
  C129: { bad: page(`<div class="g">${many(3, () => tile('Fast'))}</div>`,
    TILE),
    good: page(`<div class="g">${many(3, () => tile(
      'Stone reset by hand'))}</div>`, TILE) },
  C130: { bad: page('<h1 style="width:120px;overflow-wrap:anywhere">'
    + 'Courtyards</h1>'), good: page('<h1>Courtyards</h1>') },
  // the measured B lines of the final list
  B61: { bad: page(`<h1>Stone</h1><p>Please rotate your phone</p>${NEXT}`),
    good: page(`<h1>Stone</h1>${NEXT}`) },
  B62: { bad: page(`<h1 style="opacity:.1">Stone courtyards</h1>${NEXT}`),
    good: page(`<h1>Stone courtyards</h1>${NEXT}`) },
  B63: { bad: page(`${NEXT}<h1>Stone</h1><div style="height:2500px"></div>`
    + '<p>The end.</p>'), good: page(`<h1>Stone</h1>${NEXT}`) },
  B64: { bad: page('<h1>Map</h1><iframe src="https://www.google.com/maps/embed"'
    + ` width="600" height="300"></iframe>${NEXT}`),
    good: page(`<h1>Map</h1>${NEXT}`) },
  B65: { bad: page('<h1>Stone</h1><p>Call +971 50 123 4567</p>'
    + '<a href="/next">See the work</a>'),
    good: page(`<h1>Stone</h1>${NEXT}`) },
  B66: { bad: page(`<h1>Stone</h1><a href="/ar" hreflang="ar">🇦🇪 عربي</a>`
    + NEXT), good: page(`<h1>Stone</h1><a href="/ar" hreflang="ar">عربي</a>`
    + NEXT) },
};
