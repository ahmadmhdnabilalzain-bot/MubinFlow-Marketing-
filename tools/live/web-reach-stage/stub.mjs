// A rehearsal draft for `--stub`: a hand-made page with the three
// stage blocks, so the gates and the measures can be tried first.
const A = (t) => `<p>${t} We roast every Thursday in Al Quoz, Dubai, `
  + 'ship the bags fresh across the UAE, and keep Saturday seats for '
  + 'cupping, so you taste the roast the way we do, with a table, a cup '
  + 'and nobody rushing you at all.</p>';
const IMG = 'assets/marsa-roasters-copper-coffee-bean.png';
export const draft = async () => ({ costUsd: 0, model: 'claude-sonnet-5-6',
  text: `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Marsa Roasters | Fresh single-origin coffee in Dubai</title>
<style>body{margin:0;font:18px/1.6 system-ui;background:#f2e8dc;
color:#1f1a17}header,main,footer{max-width:60rem;margin:auto;padding:1rem}
h1,h2{line-height:1.2;text-wrap:balance}.dark{background:#1f1a17;
color:#f2e8dc;padding:2rem 1rem}img{max-width:100%;height:auto}</style>
</head><body><header><strong>Marsa Roasters</strong></header><main>
<h1>Coffee roasted on Thursday, fresh</h1>
<div data-mf-block="cloth-layer" data-mf-props='{"pins":"top"}'>
<img src="${IMG}" alt="A copper roasted coffee bean on a dark ground"
width="600" height="315"></div>
${A('Marsa Roasters sells single-origin coffee from Dubai.')}
<div class="dark" data-mf-block="env-scene"
data-mf-props='{"family":"coast","time":"dusk"}' style="min-height:260px">
<h2>The roast</h2>${A('Small batches, every Thursday.')}</div>
<h2>Subscription</h2>${A('The monthly bag arrives on the first Friday.')}
<div data-mf-block="scene-events" data-mf-props='{"specs":[{"kind":
"scrollInView","param":"amount","from":0,"to":1,"duration":400}]}'>
<div style="opacity:var(--mf-amount,1)"><h2>Cupping</h2>${A('Saturday '
  + 'cupping seats are limited.')}</div></div>
</main><footer>Marsa Roasters, Al Quoz, Dubai</footer></body></html>` });
