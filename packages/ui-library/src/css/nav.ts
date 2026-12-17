export const CSS_NAV = `
.mf-skip{position:absolute;inset-inline-start:var(--mf-space);
inset-block-start:-4rem;z-index:20;padding:12px 18px;background:var(--mf-fg);
color:var(--mf-bg);border-radius:var(--mf-r2);min-block-size:var(--mf-target);
display:inline-flex;align-items:center;}
.mf-skip:focus{inset-block-start:var(--mf-space);}
.mf-navbar{border-block-end:1px solid var(--mf-rule);position:relative;}
.mf-navbar-bar{display:flex;align-items:center;justify-content:space-between;
gap:var(--mf-space);padding:var(--mf-space) var(--mf-gutter);flex-wrap:wrap;
max-inline-size:80rem;margin-inline:auto;}
.mf-brand{font-weight:800;font-size:1.25rem;text-decoration:none;
min-block-size:var(--mf-target);display:inline-flex;align-items:center;}
.mf-navbar-toggle,.mf-icon-btn{min-inline-size:var(--mf-target);
min-block-size:var(--mf-target);display:inline-flex;align-items:center;
justify-content:center;background:transparent;color:inherit;cursor:pointer;
border:2px solid var(--mf-rule);border-radius:var(--mf-r2);font:inherit;}
.mf-nav-list{display:none;flex-basis:100%;padding-block:var(--mf-space);}
.mf-nav-list[data-open="true"]{display:grid;gap:var(--mf-space);}
.mf-nav-list ul{display:grid;gap:2px;}
.mf-nav-list li a{display:flex;align-items:center;
min-block-size:var(--mf-target);
padding-inline:var(--mf-space);text-decoration:none;border-radius:var(--mf-r1);}
.mf-nav-list li a:hover{background:var(--mf-surface);}
.mf-nav-list a[aria-current="page"]{font-weight:700;
text-decoration:underline;text-decoration-thickness:3px;
text-decoration-color:var(--mf-accent);text-underline-offset:6px;}
@media (min-width:52rem){
.mf-navbar-toggle{display:none;}
.mf-nav-list{display:flex;flex-basis:auto;align-items:center;
gap:calc(var(--mf-space)*3);
padding:0;}
.mf-nav-list ul{display:flex;gap:var(--mf-space);}}
.mf-crumbs ol{display:flex;flex-wrap:wrap;gap:4px 0;
padding:var(--mf-space) var(--mf-gutter);
max-inline-size:80rem;margin-inline:auto;font-size:.9375rem;}
.mf-crumbs li{display:inline-flex;align-items:center;}
.mf-crumbs li+li::before{content:"/";margin-inline:6px;color:var(--mf-fg-2);}
.mf-crumbs a{display:inline-flex;align-items:center;
min-block-size:var(--mf-target);
padding-inline:4px;}
.mf-crumbs a[aria-current="page"]{font-weight:700;text-decoration:none;}
.mf-tabs{padding:var(--mf-block) var(--mf-gutter);max-inline-size:72rem;
margin-inline:auto;}
.mf-tabs [role="tablist"]{display:flex;flex-wrap:wrap;gap:var(--mf-space);
border-block-end:2px solid var(--mf-rule);}
.mf-tabs [role="tab"]{min-block-size:var(--mf-target);
padding-inline:calc(var(--mf-space)*2);
background:transparent;color:var(--mf-fg-2);border:0;font:inherit;
font-weight:600;
cursor:pointer;border-block-end:4px solid transparent;margin-block-end:-2px;}
.mf-tabs [role="tab"][aria-selected="true"]{color:var(--mf-fg);
border-block-end-color:var(--mf-accent);}
.mf-tabs [role="tabpanel"]{padding-block:calc(var(--mf-space)*3);}
.mf-announce{display:flex;align-items:center;justify-content:center;
gap:var(--mf-space);padding:2px var(--mf-gutter);background:var(--mf-accent);
color:var(--mf-on-accent);font-size:.9375rem;}
.mf-announce p{padding-block:var(--mf-space);}
.mf-announce a{font-weight:700;display:inline-block;padding-block:12px;}
.mf-announce .mf-icon-btn{border-color:transparent;}
.mf-langs ul{display:inline-flex;gap:2px;border:2px solid var(--mf-rule);
border-radius:var(--mf-r2);padding:2px;}
.mf-langs a{display:inline-flex;align-items:center;justify-content:center;
min-block-size:var(--mf-target);min-inline-size:var(--mf-target);
padding-inline:12px;
text-decoration:none;border-radius:var(--mf-r1);}
.mf-langs a[aria-current="true"]{background:var(--mf-fg);color:var(--mf-bg);
font-weight:700;}
.mf-pagination ol{display:flex;flex-wrap:wrap;gap:var(--mf-space);
justify-content:center;padding:var(--mf-space);}
.mf-pagination a{display:inline-flex;align-items:center;justify-content:center;
min-block-size:var(--mf-target);min-inline-size:var(--mf-target);
border:2px solid var(--mf-rule);border-radius:var(--mf-r2);text-decoration:none;
}
.mf-pagination a[aria-current="page"]{background:var(--mf-fg);
color:var(--mf-bg);
border-color:var(--mf-fg);font-weight:700;}
`;
