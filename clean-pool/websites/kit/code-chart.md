# A small chart in plain HTML and CSS

Road: the browser. Real text, real numbers, readable without script. Name
what the figures are; never draw a figure the client has not given. Line and
area charts have not been tried for this kit.

```html chart.html
<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#f3eee4;color:#1d2a26;
font:17px/1.4 system-ui}figure{max-width:720px;margin:12vh auto;padding:0 20px}
figcaption{font:600 26px/1.2 Georgia,serif;margin-bottom:24px}
.r{display:grid;grid-template-columns:7em 1fr 3em;gap:12px;align-items:center;
margin:14px 0}.b{height:14px;border-radius:99px;background:#1f4d45;
width:var(--v);animation:g .9s cubic-bezier(.2,.7,.1,1) both}
.r:first-of-type .b{background:#a34a33}
@keyframes g{from{width:0}}
@media(prefers-reduced-motion:reduce){.b{animation:none}}</style>
<figure><figcaption>Invented example: hours open each week</figcaption>
<div class="r"><span>Marina</span><i class="b" style="--v:92%"></i>
<span>84</span></div>
<div class="r"><span>Deira</span><i class="b" style="--v:74%"></i>
<span>68</span></div>
<div class="r"><span>Al Ain</span><i class="b" style="--v:57%"></i>
<span>52</span></div></figure>
```
