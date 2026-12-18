// Base styles: tokens, reset, layout, navigation, buttons, hero.
// Logical properties only, so one sheet serves left-to-right and
// right-to-left.
export const CSS_BASE = `
.mt{--g:calc(24px*var(--d));color:var(--ink);background:var(--paper);
font:16px/1.6 "Segoe UI",system-ui,-apple-system,Tahoma,Arial,sans-serif;
-webkit-text-size-adjust:100%}
.mt *{box-sizing:border-box}
.mt h1,.mt h2,.mt h3,.mt p{margin:0}
.mt h1{font-size:clamp(2rem,5.4vw,3.8rem);line-height:1.08;
letter-spacing:-.02em;font-weight:750}
.mt[dir=rtl] h1{letter-spacing:0;line-height:1.3}
.mt h2{font-size:clamp(1.5rem,3.2vw,2.3rem);line-height:1.2;
font-weight:700}
.mt[dir=rtl] h2{line-height:1.4}
.mt h3{font-size:1.1rem;font-weight:650}
.mt h1,.mt h2{text-wrap:balance}
.mt-serif h1,.mt-serif h2{font-family:"Iowan Old Style","Palatino Linotype",
Palatino,Georgia,"Noto Naskh Arabic","Geeza Pro",serif;font-weight:600}
.mt-serif h1{letter-spacing:-.01em}
.mt a{color:inherit}
.mt-i{width:1.4em;height:1.4em;flex:none}
.mt-wrap{max-width:1160px;margin-inline:auto;padding-inline:20px}
.mt-sec{padding-block:calc(72px*var(--d))}
.mt-sec>.mt-wrap>h2{margin-bottom:var(--g)}
.mt-muted{color:color-mix(in srgb,var(--ink) 68%,var(--paper))}
.mt-eyebrow{font-size:.82rem;font-weight:650;letter-spacing:.08em;
text-transform:uppercase;color:var(--accent-text)}
.mt[dir=rtl] .mt-eyebrow{letter-spacing:0;text-transform:none}
.mt-btn{display:inline-flex;align-items:center;gap:8px;min-height:46px;
padding:0 22px;border-radius:calc(var(--r)*.8);font:inherit;
font-weight:650;text-decoration:none;border:1.5px solid var(--ink);
background:transparent;color:var(--ink);cursor:pointer}
.mt-btn.pri{background:var(--accent);border-color:var(--accent);
color:var(--on-accent)}
.mt-btn:focus-visible,.mt a:focus-visible,.mt summary:focus-visible,
.mt input:focus-visible,.mt textarea:focus-visible{outline:3px solid
var(--accent-text);outline-offset:3px}
.mt-nav{position:sticky;top:0;z-index:5;background:color-mix(in srgb,
var(--paper) 90%,transparent);backdrop-filter:blur(10px);
border-bottom:1px solid color-mix(in srgb,var(--ink) 10%,transparent)}
.mt-nav .mt-wrap{display:flex;align-items:center;gap:20px;
min-height:64px}
.mt-brand{font-weight:800;font-size:1.15rem;margin-inline-end:auto}
.mt-nav nav{display:flex;gap:22px}
.mt-nav nav a{text-decoration:none;font-weight:550}
.mt-hero{padding-block:calc(88px*var(--d)) calc(72px*var(--d))}
.mt-hero .mt-wrap{display:grid;gap:calc(40px*var(--d));
grid-template-columns:1.1fr .9fr;align-items:center}
.mt-hero .mt-lead{font-size:1.2rem;margin-block:18px 28px;
max-width:34em}
.mt-acts{display:flex;flex-wrap:wrap;gap:12px}
.mt-proof{margin-top:24px;font-size:.92rem}
.mt-acts+.mt-proof{padding-top:4px}
.mt-hero.centre .mt-wrap{grid-template-columns:1fr;text-align:center;
justify-items:center}
.mt-hero.centre .mt-acts{justify-content:center}
.mt-hero.centre .mt-lead{margin-inline:auto}
.mt-solo{min-height:100vh;display:grid;align-content:center}
.mt-menu{display:none;position:relative}
.mt-menu summary{list-style:none;cursor:pointer;display:grid;
place-items:center;width:46px;height:46px}
.mt-menu div{position:absolute;inset-inline-end:0;top:100%;
background:var(--surface);border-radius:var(--r);padding:8px;
min-width:200px;display:grid;box-shadow:0 8px 30px rgba(0,0,0,.18)}
.mt-menu a{padding:12px;text-decoration:none;font-weight:600}
.mt-art{aspect-ratio:4/3;border-radius:calc(var(--r)*1.6);
background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 88%,
var(--ink)),color-mix(in srgb,var(--accent) 45%,var(--ink)));
color:var(--on-accent);position:relative;
overflow:hidden;border:1px solid color-mix(in srgb,var(--ink) 12%,
transparent)}
.mt-art.photo{background:var(--art) center/cover}
.mt-banner{aspect-ratio:21/9;border-radius:calc(var(--r)*1.6);
background:var(--art) center/cover;width:100%;margin-top:calc(40px*var(--d));
border:1px solid color-mix(in srgb,var(--ink) 12%,transparent)}
.mt-art svg{position:absolute;inset:0;width:100%;height:100%}
.mt-art .mt-pat{animation:mt-drift calc(40s/max(var(--m),.01)) linear
infinite}
.mt-art::after{content:"";position:absolute;inset:0;
background:radial-gradient(circle at 50% 50%,transparent 30%,
color-mix(in srgb,var(--ink) 45%,transparent))}
@keyframes mt-drift{to{transform:translate(64px,64px)}}
@keyframes mt-spin{to{transform:rotate(360deg)}}
.mt-rise{opacity:1;transform:none}
.mt.js .mt-rise{opacity:calc(1 - var(--m));
transform:translateY(calc(var(--m)*16px));
transition:opacity .6s ease,transform .6s ease}
.mt.js .mt-rise.in{opacity:1;transform:none}
@media (max-width:820px){
.mt-hero .mt-wrap{grid-template-columns:1fr}
.mt-nav nav{display:none}
.mt-menu{display:block}
.mt-nav .mt-btn{min-height:40px;padding:0 14px}
.mt-brand{white-space:nowrap}
.mt-sec{padding-block:calc(48px*var(--d))}}
@media (prefers-reduced-motion:reduce){
.mt-art .mt-pat{animation:none}
.mt.js .mt-rise{opacity:1;transform:none;transition:none}}
`;
