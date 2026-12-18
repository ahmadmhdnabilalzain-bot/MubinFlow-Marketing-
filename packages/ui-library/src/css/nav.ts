import { SVG_CHEVRON_END } from "./svg";

export const CSS_NAV = `
.mf-skip{position:absolute;inset-inline-start:var(--mf-space);
inset-block-start:-4rem;z-index:20;padding:12px 18px;background:var(--mf-fg);
color:var(--mf-bg);border-radius:var(--mf-r2);min-block-size:var(--mf-target);
display:inline-flex;align-items:center;font-weight:600;}
.mf-skip:focus{inset-block-start:var(--mf-space);}
.mf-navbar{position:relative;z-index:5;
background:color-mix(in oklab,var(--mf-bg) 86%,transparent);
-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
border-block-end:1px solid var(--mf-hair);
box-shadow:0 12px 24px -22px oklch(var(--mf-shade) / .5);}
.mf-navbar-bar{display:flex;align-items:center;justify-content:space-between;
gap:var(--mf-space);padding:10px var(--mf-gutter);flex-wrap:wrap;
max-inline-size:80rem;margin-inline:auto;}
.mf-brand{font-weight:800;font-size:1.3125rem;text-decoration:none;
letter-spacing:-0.045em;min-block-size:var(--mf-target);
display:inline-flex;align-items:center;gap:10px;}
.mf-root[lang="ar"] .mf-brand{letter-spacing:0;}
.mf-brand::before{content:"";inline-size:14px;block-size:14px;
border-radius:5px;background:var(--mf-accent);transform:rotate(45deg);
box-shadow:0 0 0 4px var(--mf-glow);flex:none;}
.mf-navbar-toggle,.mf-icon-btn{min-inline-size:var(--mf-target);
min-block-size:var(--mf-target);display:inline-flex;align-items:center;
justify-content:center;background:var(--mf-card-bg);color:inherit;
cursor:pointer;border:1px solid var(--mf-hair);border-radius:var(--mf-r2);
font:inherit;box-shadow:var(--mf-shadow-1),var(--mf-hl);}
.mf-navbar-toggle:hover,.mf-icon-btn:hover{background:var(--mf-surface);}
.mf-nav-list{display:none;flex-basis:100%;padding-block:var(--mf-space);}
.mf-nav-list[data-open="true"]{display:grid;gap:var(--mf-space);}
.mf-nav-list ul{display:grid;gap:2px;}
.mf-nav-list li a{display:flex;align-items:center;
min-block-size:var(--mf-target);font-size:.9375rem;font-weight:500;
padding-inline:14px;text-decoration:none;border-radius:var(--mf-r2);
color:var(--mf-fg-2);transition:background-color var(--mf-fast) var(--mf-ease),
color var(--mf-fast) var(--mf-ease);}
.mf-nav-list li a:hover{background:var(--mf-surface);color:var(--mf-fg);}
.mf-nav-list a[aria-current="page"]{font-weight:650;color:var(--mf-fg);
background:var(--mf-surface);box-shadow:inset 0 0 0 1px var(--mf-hair);}
@media (min-width:52rem){
.mf-navbar-toggle{display:none;}
.mf-nav-list{display:flex;flex-basis:auto;align-items:center;
gap:calc(var(--mf-space)*3);padding:0;flex:1;justify-content:space-between;}
.mf-nav-list ul{display:flex;gap:4px;
margin-inline-start:calc(var(--mf-space)*3);
}}
.mf-crumbs ol{display:flex;flex-wrap:wrap;align-items:center;
padding:var(--mf-space) var(--mf-gutter);max-inline-size:80rem;
margin-inline:auto;font-size:.875rem;}
.mf-crumbs li{display:inline-flex;align-items:center;}
.mf-crumbs li+li::before{content:"";inline-size:16px;block-size:16px;
margin-inline:2px;background:var(--mf-fg-2);opacity:.6;
-webkit-mask:${SVG_CHEVRON_END} center/contain no-repeat;
mask:${SVG_CHEVRON_END} center/contain no-repeat;}
[dir="rtl"] .mf-crumbs li+li::before{transform:scaleX(-1);}
.mf-crumbs a{display:inline-flex;align-items:center;
min-block-size:var(--mf-target);padding-inline:8px;color:var(--mf-fg-2);
text-decoration:none;border-radius:var(--mf-r1);}
.mf-crumbs a:hover{color:var(--mf-fg);background:var(--mf-surface);}
.mf-crumbs a[aria-current="page"]{font-weight:650;color:var(--mf-fg);}
.mf-tabs{padding:var(--mf-block) var(--mf-gutter);max-inline-size:72rem;
margin-inline:auto;}
.mf-tabs [role="tablist"]{display:inline-flex;flex-wrap:wrap;gap:4px;
padding:4px;background:var(--mf-surface);border:1px solid var(--mf-hair);
border-radius:calc(var(--mf-r2) + 4px);}
.mf-tabs [role="tab"]{min-block-size:var(--mf-target);
padding-inline:calc(var(--mf-space)*2.5);background:transparent;
color:var(--mf-fg-2);border:1px solid transparent;font:inherit;
font-size:.9375rem;font-weight:600;cursor:pointer;border-radius:var(--mf-r2);
transition:background-color var(--mf-fast) var(--mf-ease),
color var(--mf-fast) var(--mf-ease);}
.mf-tabs [role="tab"]:hover{color:var(--mf-fg);}
.mf-tabs [role="tab"][aria-selected="true"]{color:var(--mf-fg);
background:var(--mf-card-bg);border-color:var(--mf-hair);
box-shadow:var(--mf-shadow-1),var(--mf-hl);}
.mf-tabs [role="tabpanel"]{margin-block-start:calc(var(--mf-space)*2);
padding:calc(var(--mf-space)*3);background:var(--mf-card-bg);
border:1px solid var(--mf-hair);border-radius:var(--mf-r3);
box-shadow:var(--mf-shadow-1);}
.mf-announce{display:flex;align-items:center;justify-content:center;
gap:var(--mf-space);padding:4px var(--mf-gutter);font-size:.875rem;
background-image:linear-gradient(90deg,transparent,
color-mix(in oklab,var(--mf-accent) 22%,transparent),transparent);}
.mf-announce p{padding-block:var(--mf-space);}
.mf-announce a{font-weight:650;display:inline-flex;align-items:center;
min-block-size:var(--mf-target);padding-inline:6px;color:var(--mf-accent);
text-underline-offset:4px;}
.mf-announce .mf-icon-btn{background:transparent;border-color:transparent;
box-shadow:none;}
.mf-announce .mf-icon-btn:hover{background:oklch(1 0 0 / .1);}
.mf-langs ul{display:inline-flex;gap:2px;padding:4px;
background:var(--mf-surface);border:1px solid var(--mf-hair);
border-radius:calc(var(--mf-r2) + 4px);}
.mf-langs a{display:inline-flex;align-items:center;justify-content:center;
min-block-size:var(--mf-target);min-inline-size:var(--mf-target);
padding-inline:16px;text-decoration:none;border-radius:var(--mf-r2);
font-size:.9375rem;font-weight:500;color:var(--mf-fg-2);}
.mf-langs a:hover{color:var(--mf-fg);}
.mf-langs a[aria-current="true"]{background:var(--mf-card-bg);
color:var(--mf-fg);font-weight:650;border:1px solid var(--mf-hair);
box-shadow:var(--mf-shadow-1),var(--mf-hl);}
.mf-pagination ol{display:flex;flex-wrap:wrap;gap:6px;
justify-content:center;padding:var(--mf-space);}
.mf-pagination a{display:inline-flex;align-items:center;justify-content:center;
min-block-size:var(--mf-target);min-inline-size:var(--mf-target);
border:1px solid var(--mf-hair);border-radius:var(--mf-r2);
text-decoration:none;font-weight:600;font-size:.9375rem;
background:var(--mf-card-bg);box-shadow:var(--mf-shadow-1),var(--mf-hl);
font-variant-numeric:tabular-nums;
transition:background-color var(--mf-fast) var(--mf-ease);}
.mf-pagination a:hover{background:var(--mf-surface);}
.mf-pagination a[aria-current="page"]{background-color:var(--mf-fg);
color:var(--mf-bg);border-color:var(--mf-fg);}
`;
