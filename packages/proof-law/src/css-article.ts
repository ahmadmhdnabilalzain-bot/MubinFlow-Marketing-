// The article page and the expertise page.
export const ARTICLE_CSS = `.art-head{padding-block:calc(var(--margin) * 1.6)
var(--margin)}
.art-head .h1{margin-block:1rem 1.2rem;max-inline-size:18em}
.meta{display:flex;flex-wrap:wrap;gap:.4rem 2rem;font-size:var(--sm1);
color:var(--ink-soft);margin-block-start:1.6rem;padding-block-start:1rem;
border-block-start:1px solid var(--rule)}
.meta dt{font-weight:var(--w-strong);display:inline;margin-inline-end:.4em}
.meta dd{display:inline}
.meta div{white-space:nowrap}
.toc{font-size:var(--sm1);border-block-start:2px solid var(--ink);
padding-block-start:.8rem}
.toc ol{display:grid;gap:.5rem;margin-block-start:.6rem}
.toc a{color:var(--ink)}
@media (min-width:48em){.toc{position:sticky;inset-block-start:5rem}}
.body{max-inline-size:34rem}
.body p{margin-block-end:1.1rem}
html[lang=ar] .body{max-inline-size:32rem}
.q{padding-block-start:2rem;position:relative}
.q .h2{margin-block-end:.8rem;font-size:var(--s2)}
.q .qn{display:block;font-size:var(--s5);line-height:1;
color:var(--brass);font-weight:var(--w-light);margin-block-end:.5rem}
.pull{margin-block:2.2rem;padding-inline-start:1.4rem;
border-inline-start:3px solid var(--brass);font-size:var(--s3);
line-height:var(--head-lead);font-weight:var(--w-light);
text-wrap:balance}
.tbl{inline-size:100%;border-collapse:collapse;font-size:var(--sm1);
margin-block-start:1rem}
.tbl caption{text-align:start;font-weight:var(--w-strong);
font-size:var(--s0);padding-block-end:.6rem}
.tbl th,.tbl td{text-align:start;padding-block:.65rem;padding-inline:0 .8rem;
border-block-end:1px solid var(--rule);vertical-align:baseline}
.tbl th{font-weight:var(--w-strong)}
.tbl td.n,.tbl th.n{text-align:end;white-space:nowrap}
.note{margin-block-start:2.5rem;padding-block-start:1rem;
border-block-start:1px solid var(--rule);font-size:var(--sm1);
color:var(--ink-soft)}
.tablewrap{overflow-x:auto}`;

export const EXPERTISE_CSS = `.area{padding-block:calc(var(--margin) * 1.1);
border-block-start:1px solid var(--rule)}
.area .no{font-size:var(--sm1);color:var(--brass);
font-weight:var(--w-strong);display:block;margin-block-end:.6rem}
.area .h2{margin-block-end:.8rem}
.area ul{margin-block-start:.4rem}
.area li{padding-block:.55rem;border-block-start:1px solid var(--rule);
font-size:var(--s0)}
.area .small{display:block;margin-block-end:.4rem}
.area .btn{margin-block-start:1.2rem}
.toc-list{margin-block-start:1.6rem;display:grid;gap:.2rem;
grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))}`;

// The ruling line: a vertical rule is drawn down the margin of the
// article as it is read, and the question numerals hang from it.
export const LEDGER_CSS = `.body{position:relative;
padding-inline-start:calc(var(--gutter) * 1.5)}
.body::before{content:"";position:absolute;inset-block:0;
inset-inline-start:0;inline-size:1px;background:var(--brass)}
@media (prefers-reduced-motion:no-preference){
@supports (animation-timeline:view()) {
.body{view-timeline:--art block}
.body::before{transform-origin:top;animation:ruling linear both;
animation-timeline:--art;animation-range:cover 0% cover 100%}
@keyframes ruling{from{transform:scaleY(0)}to{transform:scaleY(1)}}
}}`;
