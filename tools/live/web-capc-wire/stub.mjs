// A rehearsal draft for `--stub`: a hand-made page with seven fx
// blocks, so the gates and the measures can be tried before a model is
// asked. The live proof's page is the model's, not this one.
const A = (t) => `<p>${t} We roast every Thursday in Al Quoz, Dubai, `
  + 'ship the bags fresh across the UAE, and keep Saturday seats for '
  + 'cupping, so you taste the roast the way we do, with a table, a cup '
  + 'and nobody rushing you at all.</p>';
const D = 'min-height:260px;padding:1.5rem;background:#1f1a17;'
  + 'color:#f2e8dc';
export const draft = async () => ({ costUsd: 0, model: 'claude-sonnet-5-6',
  text: `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Marsa Roasters | Fresh single-origin coffee in Dubai</title>
<meta name="description" content="Single-origin coffee roasted every \
Thursday in Al Quoz, Dubai, and shipped fresh across the UAE.">
<link rel="canonical" href="https://marsa-roasters.example/">
<link rel="apple-touch-icon" \
href="assets/marsa-roasters-copper-coffee-bean.png">
<meta property="og:title" content="Marsa Roasters">
<meta property="og:type" content="website">
<meta property="og:url" content="https://marsa-roasters.example/">
<meta property="og:image" content="https://marsa-roasters.example/\
assets/marsa-roasters-copper-coffee-bean.png">
<meta property="og:description" content="Fresh single-origin coffee.">
<meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;font:18px/1.6 system-ui;background:#f2e8dc;
color:#1f1a17}main{max-width:60rem;margin:auto;padding:1rem}
h1,h2{line-height:1.2;text-wrap:balance}
header a{display:inline-block;min-height:44px;min-width:44px;
line-height:44px;padding:0 .5rem;margin:0 .35rem}</style></head><body>
<header><div data-mf-block="nav-fx" data-mf-props='{"mode":"dock"}'>
<a href="#roast">The roast</a> <a href="#cupping">Cupping</a>
<a href="#ship">Shipping</a></div></header><main>
<div data-mf-block="bg-liquid" data-mf-props='{"kind":"metaballs"}'
style="${D}"><h1>Coffee roasted on Thursday</h1>${
  A('Marsa Roasters sells single-origin coffee from Dubai.')}</div>
<h2 data-mf-block="text-cycle" data-mf-props='{"duration":1200}'>Roasted
fresh every week</h2>${A('Each bag leaves the roastery within a day.')}
<div data-mf-block="text-swap" data-mf-props='{"mode":"rotate"}'
style="padding:1rem;font-size:28px"><ul><li>Roasted on Thursday</li>
<li>Shipped on Friday</li><li>Brewed on Saturday</li></ul></div>
<h2 id="roast">The roast</h2>
<div data-mf-block="text-marks" data-mf-props='{"mode":"mark"}'>
<p>Each bag is <em>roasted in small batches</em> and goes out
<em>within a day</em>. We roast every Thursday in Al Quoz, Dubai, ship
the bags fresh across the UAE, and keep Saturday seats for cupping, so
you taste the roast the way we do, with a table, a cup and nobody
rushing you at all.</p></div>
<div id="cupping" data-mf-block="glow-surfaces"
data-mf-props='{"mode":"spotlight"}' style="padding:2rem">
<h2>Saturday cupping</h2>${A('Eight seats open at ten in the morning.')}</div>
<div id="ship" data-mf-block="globe" data-mf-props='{"lang":"en"}'
style="${D}">${A('The bags go to all seven emirates.')}</div>
</main><footer>Marsa Roasters, Al Quoz, Dubai</footer></body></html>` });
