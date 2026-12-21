/** Cards and galleries: a spotlight card, a ticket card, expanding
 * panels and a mosaic. Depth comes from the library's own shadows. */
export const CSS_EL_CARDS = `
.mfe-spot{--x:50%;--y:0;position:relative;max-inline-size:24rem;
padding:24px;border-radius:var(--mf-r3);background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2),var(--mf-hl);
transition:transform var(--mf-fast) var(--mf-ease);}
.mfe-spot::before{content:"";position:absolute;inset:0;
border-radius:inherit;pointer-events:none;opacity:0;
background:radial-gradient(14rem circle at var(--x) var(--y),
color-mix(in oklch,var(--mf-accent) 16%,transparent),transparent 70%);
transition:opacity .25s var(--mf-ease);}
.mfe-spot:hover{transform:translateY(-2px);}
.mfe-spot:hover::before,.mfe-spot:focus-within::before{opacity:1;}
.mfe-spot h3{margin:0 0 8px;font-size:1.25rem;line-height:1.3;}
.mfe-spot p{margin:0 0 16px;color:var(--mf-fg-2);line-height:1.6;}
.mfe-spot .mfe-eyebrow{margin-block-end:10px;font-size:.875rem;
font-weight:700;color:var(--mf-fg);opacity:.62;}
.mfe-spot a,.mfe-ticket a{display:inline-flex;align-items:center;
min-block-size:var(--mf-target);color:var(--mf-fg);font-weight:680;
text-underline-offset:4px;}
.mfe-spot a:focus-visible,.mfe-ticket a:focus-visible{
outline:3px solid var(--mf-focus);outline-offset:2px;border-radius:6px;}
.mfe-ticket{display:grid;grid-template-columns:auto minmax(0,1fr);
max-inline-size:28rem;border-radius:var(--mf-r3);
background:var(--mf-card-bg);overflow:hidden;
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2),var(--mf-hl);}
.mfe-ticket-date{display:grid;align-content:center;justify-items:center;
margin:0;padding:20px 22px;gap:2px;background:var(--mf-accent);
color:var(--mf-on-accent);}
.mfe-ticket-date b{font-size:2rem;line-height:1;
font-variant-numeric:tabular-nums;}
.mfe-ticket-date span{font-size:.875rem;font-weight:650;}
.mfe-ticket-body{padding:18px 20px;border-inline-start:.5px dotted
var(--mf-rule);}
.mfe-ticket-body h3{margin:0 0 4px;font-size:1.0625rem;line-height:1.35;}
.mfe-ticket-body p{margin:0 0 6px;color:var(--mf-fg-2);}
.mfe-panels{display:flex;flex-direction:column;gap:8px;max-inline-size:44rem;}
.mfe-panels button{--t:12%;display:flex;flex-direction:column;
justify-content:flex-end;gap:2px;flex:0 0 auto;min-block-size:3.5rem;
padding:12px 18px;border:0;border-radius:var(--mf-r3);cursor:pointer;
text-align:start;color:var(--mf-fg);font:inherit;
background:color-mix(in oklch,var(--mf-accent) var(--t),var(--mf-surface));
box-shadow:0 0 0 1px var(--mf-hair);
transition:min-block-size .32s var(--mf-ease),
box-shadow var(--mf-fast) var(--mf-ease);}
.mfe-panels button[data-tone="1"]{--t:20%;}
.mfe-panels button[data-tone="2"]{--t:8%;}
.mfe-panels button[data-tone="3"]{--t:16%;}
.mfe-panels button[aria-pressed="true"]{min-block-size:8.5rem;
box-shadow:0 0 0 1.5px var(--mf-accent),var(--mf-shadow-2);}
.mfe-panels button:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:2px;}
.mfe-panel-t{font-weight:700;font-size:1.0625rem;}
.mfe-panel-s{font-size:.9375rem;color:var(--mf-fg-2);opacity:0;
transform:translateY(4px);transition:opacity .25s var(--mf-ease),
transform .25s var(--mf-ease);}
.mfe-panels button[aria-pressed="true"] .mfe-panel-s{opacity:1;
transform:none;}
@media (min-width:48rem){.mfe-panels{flex-direction:row;block-size:13rem;}
.mfe-panels button{flex:1 1 0;min-inline-size:0;min-block-size:0;}
.mfe-panels button[aria-pressed="true"]{flex-grow:4;min-block-size:0;
transition:flex-grow .32s var(--mf-ease);}
.mfe-panels button{transition:flex-grow .32s var(--mf-ease);}}
.mfe-mosaic{display:grid;gap:10px;margin:0;padding:0;list-style:none;
grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:6.5rem;
max-inline-size:44rem;}
.mfe-mosaic li{--t:12%;display:flex;align-items:flex-end;padding:12px 14px;
border-radius:var(--mf-r3);font-weight:650;font-size:.9375rem;
background:color-mix(in oklch,var(--mf-accent) var(--t),var(--mf-surface));
box-shadow:0 0 0 1px var(--mf-hair);
animation:mfe-in .5s var(--mf-ease) backwards;
animation-delay:calc(var(--k,0) * 70ms);
transition:transform var(--mf-fast) var(--mf-ease);}
@keyframes mfe-in{from{opacity:0;transform:translateY(10px)}}
.mfe-mosaic li:hover{transform:translateY(-2px);}
.mfe-mosaic li[data-tone="1"]{--t:22%;}
.mfe-mosaic li[data-tone="2"]{--t:8%;}
.mfe-mosaic li[data-tone="3"]{--t:16%;}
.mfe-mosaic li[data-at="0"]{grid-column:span 2;grid-row:span 2;
font-size:1.125rem;}
.mfe-mosaic li[data-at="1"]{grid-row:span 2;}
@media (min-width:48rem){.mfe-mosaic{grid-template-columns:
repeat(4,minmax(0,1fr));}}
@media (prefers-reduced-motion:reduce){.mfe-spot,.mfe-spot::before,
.mfe-panels button,.mfe-panel-s,.mfe-mosaic li{transition:none;
animation:none}
.mfe-spot:hover,.mfe-mosaic li:hover{transform:none}}
`;
