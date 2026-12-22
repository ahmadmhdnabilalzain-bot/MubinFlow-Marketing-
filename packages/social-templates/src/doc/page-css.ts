// What every designed frame shares.
export const PAGE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:var(--h);overflow:hidden}
body{position:relative;font-family:"Doc Latin","Doc Arabic",sans-serif;
  -webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
[dir=rtl] body{font-family:"Doc Arabic","Doc Latin",sans-serif}
.pic,.stack,.mark,.label,.rule{position:absolute}
.pic{overflow:hidden}
.pic img{position:absolute;display:block;max-width:none}
.pic img.flip{transform:scaleX(-1)}
.pic.lift{box-shadow:0 32px 64px -32px rgba(0,0,0,.24),
  0 0 0 1px rgba(127,127,127,.22)}
.scrim{position:absolute;inset:0}
.scrim.full{background:color-mix(in srgb,var(--sc) 62%,transparent)}
.scrim.top{background:linear-gradient(to bottom,var(--sc) 0,var(--sc) 3%,
  color-mix(in srgb,var(--sc) 82%,transparent) 34%,transparent 68%)}
.scrim.both{background:linear-gradient(to bottom,var(--sc) 0,
  var(--sc) 3%,color-mix(in srgb,var(--sc) 86%,transparent) 28%,
  transparent 48%),linear-gradient(to top,var(--sc) 0,
  color-mix(in srgb,var(--sc) 70%,transparent) 9%,transparent 22%)}
.scrim.foot{background:linear-gradient(to top,var(--sc) 0,
  color-mix(in srgb,var(--sc) 70%,transparent) 9%,transparent 22%)}
.scrim.bottom{background:linear-gradient(to top,var(--sc) 0,
  color-mix(in srgb,var(--sc) 82%,transparent) 34%,transparent 68%)}
.scrim.start{background:linear-gradient(to right,var(--sc) 0,
  color-mix(in srgb,var(--sc) 80%,transparent) 40%,transparent 76%)}
[dir=rtl] .scrim.start{transform:scaleX(-1)}
.stack{display:flex;flex-direction:column;align-items:flex-start;
  text-align:start}
.stack.center{align-items:center;text-align:center}
.t{max-width:100%;text-wrap:balance;flex:none}
.headline{line-height:1.02;letter-spacing:-.028em;width:100%}
.support{line-height:1.38;letter-spacing:-.004em;max-width:780px}
.kicker{line-height:1.3}
.figure{line-height:1;letter-spacing:-.02em;font-variant-numeric:
  tabular-nums}
.hot{color:var(--hot)}
[dir=rtl] .t{letter-spacing:0}
[dir=rtl] .headline{line-height:1.3;padding-bottom:.08em}
[dir=rtl] .support{line-height:1.65}
.mark{line-height:1;white-space:nowrap}
.mark bdi{display:flex;align-items:baseline;gap:calc(var(--ms)*.34)}
.wm{display:inline-block}
.wm svg{height:100%;width:auto;display:block}
.name{font:700 var(--ms)/1 "Doc Latin","Doc Arabic",sans-serif}
.product{font:500 calc(var(--ms)*1.08)/1 "Doc Latin",sans-serif;
  letter-spacing:-.01em;opacity:.82}
.label{font-size:26px;line-height:1.2;max-width:420px}
`;
