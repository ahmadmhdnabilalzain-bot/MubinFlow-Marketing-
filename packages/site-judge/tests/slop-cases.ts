// One small page per tell, plus a page with none. Each page sets its
// own font so only the tell under test can fire.
const FONT = "font-family: Georgia, 'Source Serif 4', serif;";
const META = `<meta name="viewport" content="width=device-width,
  initial-scale=1,minimum-scale=1">`;
const head = (css: string) =>
  `${META}<style>body{margin:0;${FONT}}${css}</style>`;
const hero = (extra = "") => `<main style="display:flex;gap:40px;
  padding:40px"><div><h1 style="${extra}">Slow coffee, roasted in Sharjah
  </h1><p>Beans roasted twice a week.</p></div><img alt="" width="400"
  height="300" style="background:#c96;width:400px;height:300px"></main>`;

export const GOOD = head("") + hero();

const card = (n: string) => `<div style="width:200px"><svg width="32"
  height="32"><circle cx="16" cy="16" r="14"/></svg><h3>${n}</h3>
  <p>Text for ${n}.</p></div>`;

export const BAD: Record<string, string> = {
  "default-font": `<style>body{font-family:Inter,sans-serif}</style>
    <h1>Welcome</h1><p>Hello.</p>`,
  "purple-blue-gradient": head("") + hero() + `<div style="height:80px;
    background:linear-gradient(90deg,#3b82f6,#8b5cf6)"></div>`,
  "gradient-text": head("") + hero() + `<h2 style="background:
    linear-gradient(90deg,#f90,#f06);-webkit-background-clip:text;
    background-clip:text;color:transparent">Bold words</h2>`,
  "centred-hero": head(`main{text-align:center;padding:200px 40px;
    min-height:600px}`) + `<main><h1>Grow faster</h1><p>The platform for
    teams.</p><a href="#">Start</a></main>`,
  "icon-card-grid": head("") + hero() + `<section style="display:flex;
    gap:20px">${card("One")}${card("Two")}${card("Three")}</section>`,
  "glass-panel": head("") + hero() + `<div style="background:#f90;
    padding:40px"><div style="backdrop-filter:blur(12px);
    background:rgba(255,255,255,.2);width:300px;height:120px">Glass
    </div></div>`,
  "emoji-bullet": head("") + hero() + `<ul><li>🚀 Fast</li>
    <li>✨ Simple</li><li>🔒 Safe</li></ul>`,
  "side-stripe": head("") + hero() + [1, 2].map(() => `<div style="
    border-left:4px solid #e11d48;border-radius:8px;width:300px;
    height:60px;margin:8px">A card</div>`).join(""),
  "eyebrow-pill": head("") + `<main style="padding:40px"><span style="
    display:inline-block;border-radius:999px;background:#eee;
    padding:4px 12px;height:24px;line-height:24px">New this week</span>
    <h1>Slow coffee</h1></main>`,
  "purple-glow": head("") + hero() + [1, 2].map(() => `<div style="
    width:200px;height:80px;margin:20px;box-shadow:0 0 40px 10px
    rgba(139,92,246,.6)">Glow</div>`).join(""),
};

export const WIDE = head("") + `<h1>Wide</h1><div style="width:700px;
  height:40px;background:#ccc">Too wide for a phone</div>`;
export const CLIPPED = head("") + `<div style="width:120px;height:24px;
  overflow:hidden;white-space:nowrap">A long line of text that is cut
  off by its box</div>`;
export const FITS = head("") + `<h1>Fits</h1><p>Short text that wraps
  and fits at every width, however narrow the screen is.</p>`;
