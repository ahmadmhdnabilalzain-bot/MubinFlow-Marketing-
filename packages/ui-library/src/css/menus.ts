export const CSS_MENUS = `
.mf-dropdown{position:relative;display:inline-block;}
.mf-dd-btn .mf-icon{transition:transform var(--mf-fast) var(--mf-ease);}
.mf-dd-btn[aria-expanded="true"] .mf-icon{transform:rotate(180deg);}
.mf-dd-panel{position:absolute;inset-block-start:calc(100% + 8px);
inset-inline-start:0;z-index:10;padding:8px;
min-inline-size:min(19rem,calc(100vw - 32px));
max-inline-size:calc(100vw - 32px);
background:var(--mf-card-bg);border:1px solid var(--mf-hair);
border-radius:var(--mf-r3);box-shadow:var(--mf-shadow-3),var(--mf-hl);}
.mf-dd-panel[hidden]{display:none;}
.mf-dd-panel ul{display:grid;gap:2px;}
.mf-dd-panel a{display:flex;gap:12px;align-items:center;
min-block-size:var(--mf-target);padding:10px 12px;text-decoration:none;
border-radius:var(--mf-r2);}
.mf-dd-panel a:hover,.mf-dd-panel a:focus-visible{background:var(--mf-surface);}
.mf-dd-panel a>.mf-icon{inline-size:36px;block-size:36px;padding:8px;
border-radius:var(--mf-r2);background:color-mix(in oklab,var(--mf-accent) 26%,
var(--mf-card-bg));border:1px solid color-mix(in oklab,var(--mf-accent) 55%,
transparent);}
.mf-dd-panel a span{display:grid;line-height:1.35;}
.mf-dd-panel small{font-size:.8125rem;}
.mf-search{display:grid;gap:14px;max-inline-size:40rem;}
.mf-search form{display:flex;gap:var(--mf-space);flex-wrap:wrap;}
.mf-search .mf-input-wrap{flex:1 1 16rem;}
.mf-chips{display:flex;flex-wrap:wrap;gap:8px;}
.mf-chips a{display:inline-flex;align-items:center;
min-block-size:var(--mf-target);padding-inline:16px;border-radius:99px;
border:1px solid var(--mf-hair);background:var(--mf-card-bg);
font-size:.875rem;font-weight:600;text-decoration:none;
box-shadow:var(--mf-shadow-1);}
.mf-chips a:hover{background:var(--mf-surface);}
.mf-command{display:grid;gap:12px;max-inline-size:34rem;padding:12px;
background:var(--mf-card-bg);border:1px solid var(--mf-hair);
border-radius:calc(var(--mf-r3)*1.25);box-shadow:var(--mf-shadow-3),
var(--mf-hl);}
.mf-cmd-h{font-size:.75rem;font-weight:700;letter-spacing:.04em;
text-transform:uppercase;color:var(--mf-fg-2);padding:6px 12px;}
.mf-root[lang="ar"] .mf-cmd-h{letter-spacing:0;text-transform:none;
font-size:1rem;}
.mf-command ul{display:grid;gap:2px;}
.mf-command li a{display:flex;align-items:center;gap:12px;
min-block-size:var(--mf-target);padding:8px 12px;text-decoration:none;
border-radius:var(--mf-r2);font-weight:550;}
.mf-command li a small{margin-inline-start:auto;}
.mf-command li a:hover,.mf-command li a:focus-visible{
background:var(--mf-surface);}
.mf-cmd-empty{padding:16px 12px;}
.mf-menu-demo{min-block-size:26rem;}
`;
