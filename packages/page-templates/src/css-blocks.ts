// Section styles: logo strip, stats, features, bento, quotes,
// pricing, steps, faq, form, call to action and footer.
export const CSS_BLOCKS = `
.mt-grid{display:grid;gap:var(--g);
grid-template-columns:repeat(var(--cols,3),1fr)}
.mt-card{background:var(--surface);border-radius:var(--r);
padding:calc(26px*var(--d));border:1px solid color-mix(in srgb,
var(--ink) 10%,transparent)}
.mt-card p{margin-top:8px}
.mt-card .mt-i{color:var(--accent-text);margin-bottom:12px}
.mt-stats{display:grid;grid-template-columns:repeat(4,1fr);
gap:var(--g)}
.mt-stats b{display:block;font-size:clamp(1.7rem,3.4vw,2.6rem);
line-height:1.1;font-variant-numeric:tabular-nums}
.mt-bento{display:grid;gap:var(--g);grid-template-columns:repeat(4,1fr);
grid-auto-rows:minmax(150px,auto)}
.mt-bento .mt-card:nth-child(1){grid-column:span 2;grid-row:span 2}
.mt-bento .mt-card:nth-child(4){grid-column:span 2}
.mt-bento.six .mt-card:nth-child(4){grid-column:span 1}
.mt-bento.six .mt-card:nth-child(5){grid-column:span 2}
.mt-tick{list-style:none;margin:24px 0 0;padding:0;display:grid;
gap:10px}
.mt-tick li::before{content:"\\2713";color:var(--accent-text);
font-weight:800;margin-inline-end:10px}
.mt-bento .mt-card.pic{background:linear-gradient(0deg,rgba(0,0,0,.62),
transparent 60%),var(--art) center/cover;color:#fff;display:flex;
flex-direction:column;justify-content:end}
.mt-bento .mt-card.pic p,.mt-bento .mt-card.pic .mt-i{color:#fff}
.mt-q{font-size:1.15rem;line-height:1.55}
.mt-who{margin-top:14px;font-size:.92rem}
.mt-wall{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--g)}
.mt-quote{display:grid;gap:14px;align-content:start;position:relative}
.mt-quote.big{grid-column:span 2;background:var(--ink);color:var(--paper)}
.mt-quote.big .mt-muted{color:color-mix(in srgb,var(--paper) 70%,var(--ink))}
.mt-quote.big .mt-q{font-size:clamp(1.3rem,2.6vw,1.9rem);line-height:1.4}
.mt-quote.big .mt-stars,.mt-quote.big .mt-mark,
.mt-quote.big .mt-sample{color:var(--paper)}
.mt-mark{font:700 4rem/0.6 Georgia,serif;color:var(--accent-text);
height:28px}
.mt-stars{letter-spacing:.15em;color:var(--accent-text);font-size:.95rem}
.mt-av{display:inline-grid;place-items:center;width:40px;height:40px;
border-radius:50%;background:var(--accent);color:var(--on-accent);
font-weight:700;margin-inline-end:12px}
.mt-quote .mt-who{display:flex;align-items:center;margin-top:6px}
.mt-price{display:flex;flex-direction:column;gap:14px}
.mt-price strong{font-size:2rem;line-height:1}
.mt-price ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.mt-price li::before{content:"";display:inline-block;width:.5em;
height:.5em;border-radius:50%;background:var(--accent-text);
margin-inline-end:10px}
.mt-price.hot{border:2px solid var(--accent-text)}
.mt-steps{counter-reset:s;display:grid;gap:var(--g);
grid-template-columns:repeat(3,1fr)}
.mt-steps .mt-card::before{counter-increment:s;content:counter(s);
display:grid;place-items:center;width:34px;height:34px;
border-radius:50%;background:var(--accent);color:var(--on-accent);
font-weight:700;margin-bottom:12px}
.mt-faq details{border-bottom:1px solid color-mix(in srgb,var(--ink)
18%,transparent);padding-block:16px}
.mt-faq summary{cursor:pointer;font-weight:650;list-style:none}
.mt-faq summary::after{content:"+";float:inline-end;font-size:1.3em}
.mt-faq details[open] summary::after{content:"\\2212"}
.mt-faq p{margin-top:10px}
.mt-form{display:grid;gap:14px;max-width:520px}
.mt-form label{display:grid;gap:6px;font-weight:600}
.mt-form input,.mt-form textarea{font:inherit;padding:12px 14px;
border-radius:calc(var(--r)*.6);border:1.5px solid color-mix(in srgb,
var(--ink) 35%,var(--paper));background:var(--surface);
color:var(--ink);min-height:46px}
.mt-form .mf-consent{display:flex;gap:10px;align-items:center;
min-height:44px;font-weight:400}
.mt-form input[type=checkbox]{width:24px;height:24px;min-height:0;
flex:none;padding:0}
.mf-notice{margin:0;font-weight:600}
.mt-contact{display:grid;grid-template-columns:1fr 1fr;gap:var(--g);
align-items:start}
.mt-cta{background:var(--accent);color:var(--on-accent);
border-radius:calc(var(--r)*1.6);padding:calc(48px*var(--d));
text-align:center;display:grid;gap:18px;justify-items:center}
.mt-cta .mt-btn{border-color:var(--on-accent);color:var(--on-accent)}
.mt-logos{display:flex;flex-wrap:wrap;gap:12px 36px;
justify-content:center;font-weight:750;font-size:1.1rem;opacity:.7}
.mt-foot{background:var(--ink);color:var(--paper);padding-block:48px}
.mt-foot a,.mt-foot .mt-link{opacity:.8;text-decoration:none;display:block;
padding-block:4px}
.mt-foot .mt-wrap{display:grid;gap:var(--g);
grid-template-columns:2fr repeat(3,1fr)}
.mt-foot small{display:block;margin-top:28px;opacity:.7}
.mt-foot.min .mt-wrap{display:flex;flex-wrap:wrap;
justify-content:space-between;align-items:center}
.mt-site fieldset{border:0;padding:0;margin:0;display:grid;gap:8px}
.mt-slot{display:flex!important;grid-template-columns:none;gap:10px;
align-items:center;font-weight:500!important}
.mt-site-blog{list-style:none;padding:0;display:grid;gap:var(--g)}
.mf-form{display:grid;gap:14px;max-width:520px;position:relative}
.mf-trap{left:auto!important;inset-inline-start:0!important;
clip-path:inset(50%);white-space:nowrap}
.mf-row{display:grid;gap:6px;font-weight:600}
.mf-form input:not([type=checkbox]):not([type=hidden]),.mf-form textarea{
font:inherit;padding:12px 14px;border-radius:calc(var(--r)*.6);
border:1.5px solid color-mix(in srgb,var(--ink) 35%,var(--paper));
background:var(--surface);color:var(--ink);min-height:46px}
.mf-form button{font:inherit;font-weight:650;padding:12px 22px;
border-radius:999px;border:0;background:var(--accent);
color:var(--on-accent);min-height:46px;cursor:pointer}
.mf-consent{display:flex;gap:10px;align-items:start;font-size:.9em}
@media (max-width:820px){
.mt-grid,.mt-steps,.mt-contact{grid-template-columns:1fr}
.mt-stats{grid-template-columns:repeat(2,1fr)}
.mt-bento{grid-template-columns:1fr 1fr}
.mt-bento .mt-card:nth-child(n){grid-column:auto;grid-row:auto}
.mt-bento .mt-card:nth-child(1){grid-column:span 2}
.mt-wall{grid-template-columns:1fr}
.mt-quote.big{grid-column:auto}
.mt-foot .mt-wrap{grid-template-columns:1fr 1fr}}
@media (max-width:480px){.mt-bento{grid-template-columns:1fr}
.mt-bento .mt-card:nth-child(1){grid-column:auto}}
`;
