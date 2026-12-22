// The home page's sections after the opening. Each is drawn from the
// seat's own plan where it gave one (its markup, its screen; its CSS is
// already on the page); else code composes it from the copy's shape, on
// the same stage.
import { esc, tagOf } from './html.mjs';
import { section } from './layouts.mjs';
import { fillSlots, slotFaults } from './slots.mjs';
import { joining } from './stage-draw.mjs';
import { runsOf, shapeOf, spoken } from './stage-shape.mjs';
import { actionLink, altOf } from './stage.mjs';

/** A screen shown as a near detail: its top start, larger than its
 * frame; a phone gets the screen's own readable crop. The end tag keeps
 * the picture step from wrapping the picture a second time. */
export function detail(s, alt) {
  if (!s) return '';
  const small = s.focus ? `<source media="(max-width:40rem)" srcset="${
    s.focus.src}" width="${s.focus.w}" height="${s.focus.h}"></source>` : '';
  return `<figure class="st-detail"><picture>${small}<img src="${s.src}" `
    + `width="${s.w}" height="${s.h}" alt="${esc(alt)}" loading="lazy">`
    + '</picture></figure>';
}

const button = (p, i) => actionLink(p.first.groups[i], p, i,
  i ? 'btn alt' : 'btn');

const actions = (p) => `<div class="acts">${p.first.groups
  .map((_, i) => button(p, i)).join('')}</div>`;

/** The section as the seat laid it out, or null without a usable plan. */
function planned(nodes, p, plan, n) {
  if (!plan?.html || slotFaults(plan.html, plan.screen).length) return null;
  const shot = p.screens[plan.screen];
  const owner = p.first.groups.find((g) => g.screens
    ?.includes(plan.screen)) ?? p.first.groups[0];
  return `<section class="sec own st-stage" id="m${n}">\n<div class="wrap">`
    + `\n${fillSlots(plan.html, nodes, { acts: actions(p),
      figure: detail(shot, altOf(owner, p.lang)) })}\n</div>\n</section>`;
}

const run = (r) => `<span class="${r.i === null ? 'st-intro'
  : `st-say st-say-${r.i + 1}`}">${esc(r.text)}</span>`;

/** Two places (with a screen each) or two paths (with a button each).
 * Each paragraph stays one paragraph; the styles stand its runs beside
 * what they speak of. */
function twoUp(nodes, p, shape, n) {
  const runs = runsOf(nodes, p.first.groups, p.lang);
  const under = spoken(runs).map((i) => {
    const g = p.first.groups[i];
    const id = g.screens?.find((s) => p.screens[s]);
    return `<div class="st-under st-under-${i + 1}">${shape === 'paths'
      ? button(p, i) : detail(p.screens[id], altOf(g, p.lang))}</div>`;
  });
  const text = runs.map((r) => `<p>${r.map(run).join(' ')}</p>`);
  return `<section class="st-what st-${shape}" id="m${n}">\n${
    tagOf(nodes[0])}\n<div class="st-two">\n${[...text, ...under]
    .join('\n')}\n</div>\n</section>`;
}

/** Large words; the first such section also draws the joining. */
function words(nodes, drawn, n) {
  const [head, ...body] = nodes;
  return `<section class="st-what st-words-only${drawn ? ' st-joined' : ''
  }" id="m${n}">\n<div class="st-copy">\n${tagOf(head)}\n${body
    .map((x) => tagOf(x)).join('\n')}\n</div>${
    drawn ? `\n${joining()}` : ''}\n</section>`;
}

/** `sections`: nodes per section; `all`: every section of the page, in
 * the plan's order; `plan`: the page's plan, if any. */
export function stageMore(sections, p, all, plan) {
  let drawn = false;
  return sections.map((nodes) => {
    const n = all.indexOf(nodes);
    const own = plan?.sections?.[n];
    if (nodes[0]?.k !== 'h2') return `<section class="st-what">\n${nodes
      .map((x) => tagOf(x)).join('\n')}\n</section>`;
    const made = planned(nodes, p, own, n + 1);
    if (made) return made;
    const shape = shapeOf(p.english?.[n] ?? nodes, p.first.groups);
    if (shape === 'paths' || shape === 'places') {
      return twoUp(nodes, p, shape, n + 1);
    }
    if (shape === 'other') {
      return section(nodes, { layout: own?.layout ?? 'rows', n: n + 1,
        acts: actions(p) });
    }
    const first = !drawn;
    drawn = true;
    return words(nodes, first, n + 1);
  }).join('\n');
}
