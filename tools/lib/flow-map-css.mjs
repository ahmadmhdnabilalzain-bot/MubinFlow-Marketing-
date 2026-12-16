// Styles of docs/flow-map/index.html: plain CSS, no external file.
export const CSS = `
:root{--bg:#fafaf7;--fg:#1d1d1b;--mute:#66665f;--line:#d9d8d0;
--card:#fff;--ok:#1b6e45;--okbg:#e5f4ec;--bad:#b3261e;--badbg:#fdecea;
--part:#8a5a00;--partbg:#fff3d6;--chip:#eeede6}
@media (prefers-color-scheme:dark){:root{--bg:#161614;--fg:#eceae2;
--mute:#a09e94;--line:#3a3a35;--card:#1e1e1b;--ok:#6fd0a0;
--okbg:#17302a;--bad:#ff8a80;--badbg:#3a1d1b;--part:#f0c060;
--partbg:#38301a;--chip:#2a2a26}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);
font:15px/1.5 system-ui,sans-serif}
main{max-width:980px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:1.5rem;margin:0 0 4px}
.sub{color:var(--mute);margin:0 0 20px}
.key{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 24px}
.lane{background:var(--card);border:1px solid var(--line);
border-left:6px solid var(--line);border-radius:8px;padding:14px 16px}
.lane.proven{border-left-color:var(--ok)}
.lane.partial{border-left-color:var(--part)}
.lane.gap{border-left-color:var(--bad)}
.lane h2{font-size:1.05rem;margin:0 0 8px;display:flex;gap:8px;
align-items:baseline;flex-wrap:wrap}
.n{color:var(--mute);font-weight:400}
.badge{font-size:.75rem;border-radius:99px;padding:1px 9px}
.badge.proven{background:var(--okbg);color:var(--ok)}
.badge.partial{background:var(--partbg);color:var(--part)}
.badge.gap{background:var(--badbg);color:var(--bad)}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:12px 24px}
@media (max-width:700px){.cols{grid-template-columns:1fr}}
h3{font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;
color:var(--mute);margin:10px 0 4px}
.chip{display:inline-block;background:var(--chip);border-radius:6px;
padding:1px 8px;margin:0 4px 4px 0;font-size:.82rem}
.chip small{color:var(--mute)}
ul{margin:0;padding:0;list-style:none}
li{margin:0 0 6px}
li.ok::before{content:"\\2713 ";color:var(--ok);font-weight:700}
li.no{color:var(--bad)}
li.no::before{content:"\\2717 ";font-weight:700}
code{font-size:.78rem;color:var(--mute);word-break:break-all}
.client{background:var(--partbg);border-radius:6px;padding:4px 10px;
font-size:.88rem;margin:0 0 6px}
.pass{font-size:.85rem}
.arrow{display:block;margin:2px auto;color:var(--mute)}
.gaps{margin-top:32px;border:1px solid var(--bad);border-radius:8px;
background:var(--badbg);padding:12px 16px}
.gaps h2{margin:0 0 8px;font-size:1.05rem;color:var(--bad)}

.chart{width:100%;height:auto;display:block;background:var(--card);
border:1px solid var(--line);border-radius:8px;margin:0 0 24px}
.chart text{font:12px system-ui,sans-serif;fill:var(--fg)}
.chart .t{font-weight:600;font-size:13px}
.chart .s{fill:var(--mute);font-size:11px}
.chart .p{font-size:11px}
.chart .p.ok,.chart .l.ok{fill:var(--ok)}
.chart .p.bad,.chart .l.bad{fill:var(--bad);font-weight:600}
.chart .l{font-size:11px}
.chart .shape{fill:var(--card);stroke-width:2}
.chart .shape.ok{stroke:var(--ok)}
.chart .shape.bad{stroke:var(--bad);fill:var(--badbg)}
.chart .pill.ok{fill:var(--okbg)}
.chart .edge{fill:none;stroke-width:2}
.chart .edge.ok{stroke:var(--mute)}
.chart .edge.bad{stroke:var(--bad);stroke-dasharray:6 4}
.chart .edge.loop{stroke-dasharray:2 4}
.chart .edge.approval{stroke-dasharray:3 3}
.chart .head.ok{fill:var(--mute)}
.chart .head.bad{fill:var(--bad)}
details{margin:0 0 8px;background:var(--card);border:1px solid var(--line);
border-radius:8px;padding:6px 12px}
summary{cursor:pointer;font-weight:600}
summary.bad{color:var(--bad)}
.proofs h2,.steps h2{font-size:1.05rem;margin:24px 0 8px}
`;
