// What every family shares: the reset, the type switches for Arabic,
// the photo and scrim helpers, the grain and the story safe zones.
const NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/"
  + "2000/svg' width='220' height='220'><filter id='n'><feTurbulence "
  + "type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles="
  + "'stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 "
  + ".55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'"
  + "/></svg>\")";

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:var(--h);overflow:hidden;background:var(--g);
  color:var(--i)}
body{font-family:var(--fb);-webkit-font-smoothing:antialiased;
  font-optical-sizing:auto}
.s{position:absolute;inset:0;overflow:hidden;display:flex;
  flex-direction:column}
h1,h2{font-family:var(--fd);font-size:var(--hs);font-weight:var(--hw,700);
  line-height:var(--lh,1.06);letter-spacing:var(--hls,0);
  text-wrap:balance}
p{text-wrap:pretty}
.ph{background-size:cover;background-position:center;position:relative;
  filter:contrast(1.05) saturate(1.07)}
.ic{width:1em;height:1em;flex:none}
[dir=rtl] .dir{transform:scaleX(-1)}
[dir=rtl] *{letter-spacing:0!important;text-transform:none!important}
[dir=rtl] h1,[dir=rtl] h2{line-height:1.28;padding-block:.12em;
  font-style:normal!important}
[dir=rtl] p{line-height:1.7}
.grain::after{content:"";position:absolute;inset:0;pointer-events:none;
  background-image:${NOISE};opacity:var(--grain,.16);
  mix-blend-mode:multiply}
.scrim-b{position:absolute;inset:0;background:linear-gradient(to top,
  rgba(9,9,12,.86) 0,rgba(9,9,12,.55) 38%,rgba(9,9,12,0) 68%)}
.scrim-t{position:absolute;inset:0;background:linear-gradient(to bottom,
  rgba(9,9,12,.8) 0,rgba(9,9,12,0) 48%)}
.wm{font-family:var(--fd);font-weight:800;font-size:34px;
  letter-spacing:var(--wls,0)}
.logo{display:inline-flex;height:52px;align-items:center}
.logo svg{height:100%;width:auto}
.cta{display:inline-flex;align-items:center;gap:14px;font-weight:700;
  font-size:34px;font-family:var(--fb)}
body.role-story .safe{padding-top:250px;padding-bottom:340px}
body.role-story .top{padding-top:250px}
`;
