// A rehearsal draft for `--stub`: a hand-made page with three blocks,
// so the gates and the measures can be tried before a model is asked.
// The live proof's page is the model's, not this one.
const A = (t) => `<p>${t} We roast every Thursday in Al Quoz, Dubai, `
  + 'ship the bags fresh across the UAE, and keep Saturday seats for '
  + 'cupping, so you taste the roast the way we do, with a table, a cup '
  + 'and nobody rushing you at all.</p>';
const mount = (id, props, inner, css = '') => `<div data-mf-block="${id}" `
  + `data-mf-props='${props}' style="min-height:240px;${css}">${inner}</div>`;
export const draft = async () => ({ costUsd: 0, model: 'claude-sonnet-5-5',
  text: `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Marsa Roasters | Fresh single-origin coffee in Dubai</title>
<style>body{margin:0;font:18px/1.6 system-ui;background:#f2e8dc;
color:#1f1a17}header,main,footer{max-width:60rem;margin:auto;padding:1rem}
a:focus{outline:3px solid #8a4b0f}h1,h2{line-height:1.2;text-wrap:balance}
.hero{background:#1f1a17;color:#f2e8dc;padding:2rem 1rem}</style></head>
<body><header><strong>Marsa Roasters</strong></header><main>
<img src="assets/marsa-roasters-copper-coffee-bean.png"
alt="A copper roasted coffee bean on a dark ground" width="600"
height="315" style="max-width:100%;height:auto">
${mount('shader-sky', '{"shader":"dawn-sky","colour1":"#1f1a17",'
  + '"colour2":"#c9803a"}', `<div class="hero">
<h1>Coffee roasted on Thursday, fresh</h1>${
    A('Marsa Roasters sells single-origin coffee from Dubai.')}</div>`)}
<h2>The roast</h2>${A('Each bag is roasted in small batches.')}
${mount('fluid-ink', '{"ink":"#c9803a","base":"#1f1a17"}',
  '<p>Beans, water and heat. Nothing else goes in the bag.</p>')}
<h2>Subscription</h2>${A('The monthly bag arrives on the first Friday.')}
<h2>Cupping</h2>${A('Saturday cupping seats are limited.')}
${mount('particle-form', '{"word":"Marsa","label":"Marsa"}',
  '<p>Marsa Roasters, Al Quoz, Dubai</p>', 'background:#1f1a17;'
  + 'color:#f2e8dc')}
</main><footer>Marsa Roasters, Al Quoz, Dubai</footer></body></html>` });
