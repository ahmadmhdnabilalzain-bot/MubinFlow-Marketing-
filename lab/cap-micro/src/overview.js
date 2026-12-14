import { CLIENTS, tile } from './clients.js';

const TABS = [
  ['Overview', '<strong>AED 38,450</strong><p>Billed this month across '
    + 'eight clients. Six invoices are still open.</p>'],
  ['Invoices', '<strong>6 open</strong><p>Three are due this week. The '
    + 'oldest is nine days past due.</p>'],
  ['Payouts', '<strong>AED 21,900</strong><p>Settles on Thursday. '
    + 'Nothing is held back for review.</p>'],
];

export function overview() {
  const tabs = TABS.map(([name, body], i) => `<button role="tab"
    aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"
    data-body="${body.replace(/"/g, '&quot;')}">${name}</button>`)
    .join('');
  const chips = ['All', 'Retail', 'Hospitality', 'Logistics', 'Health']
    .map((k, i) => `<button class="chip" data-kind="${k}"
      aria-pressed="${i === 0}">${k}</button>`).join('');
  return `<section class="hero" style="padding-bottom:8px">
    <p class="eyebrow">Demo 2 &middot; view transitions</p>
    <h1>State changes you can <em>follow.</em></h1>
    <p class="lede">Tabs slide, filters reflow, and a name becomes the
    page it opens. All in one document.</p></section>
  <div class="tabs-wrap"><div class="seg" role="tablist"
    aria-label="Summary" style="justify-self:start">${tabs}</div>
    <div class="panel" role="tabpanel">${TABS[0][1]}</div></div>
  <div class="chips" style="margin-top:36px" role="group"
    aria-label="Filter clients">${chips}</div>
  <ul class="tiles">${CLIENTS.map((c) => `<li style="display:contents">
    ${tile(c)}</li>`).join('')}</ul>`;
}
