// What a pointer, a key or an opening brings up on a page (page-seen.mjs):
// each is done in turn. Where the browser then paints something else, a
// picture of the screen is set against the one at rest: what shows no
// difference there is none. Two builds are compared by what was painted.
// Where a link it brings up goes is read too.
// One part of each kind is tried (every opening): what is not tried cannot
// pass as unchanged, for only the same files do.
import crypto from 'node:crypto';

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');
/** Parts tried on one view; past this the rest are not looked at. */
export const TRIES = 16;
const kindOf = (el) => [el.tagName, el.className?.baseVal ?? el.className,
  el.parentElement?.tagName, el.parentElement?.className].join('|');

/** In the page: what to hover, focus, press or open, as CSS selectors. */
function targetsOf() {
  const found = { hover: new Set(), focus: new Set(), active: new Set() };
  const split = (s) => {
    const out = [];
    let depth = 0;
    let from = 0;
    for (let i = 0; i < s.length; i += 1) {
      if (s[i] === '(') depth += 1;
      else if (s[i] === ')') depth -= 1;
      else if (s[i] === ',' && !depth) {
        out.push(s.slice(from, i));
        from = i + 1;
      }
    }
    return [...out, s.slice(from)];
  };
  const rules = (list) => [...list].forEach((r) => {
    if (r.cssRules?.length) rules(r.cssRules);
    for (const one of split(r.selectorText ?? '')) {
      const m = /:(hover|focus(-within|-visible)?|active)/.exec(one);
      if (!m) continue;
      const head = one.slice(0, m.index);
      const at = /[\s>+~]$|^$/.test(head) ? `${head}*` : head.trim();
      // only what can take the focus is given it
      const can = ':is(a[href],button,input,select,textarea,summary,'
        + '[tabindex])';
      if (m[1] === 'focus-within') found.focus.add(`${at} ${can}`);
      else if (m[1].startsWith('focus')) found.focus.add(`${at}${can}`);
      else found[m[1]].add(at);
    }
  });
  for (const s of document.styleSheets) {
    try { rules(s.cssRules); } catch { /* from elsewhere: not read */ }
  }
  return [...['hover', 'focus', 'active'].flatMap((how) =>
    [...found[how]].map((selector) => ({ how, selector }))),
  ...['details', '[popover]', 'dialog', '[aria-expanded="false"]']
    .map((selector) => ({ how: 'open', selector }))];
}

const DO = {
  hover: async (page, h) => h.hover({ force: true, timeout: 2000 }),
  focus: async (page, h) => h.evaluate((el) =>
    el.focus({ preventScroll: true })),
  active: async (page, h) => {
    await h.hover({ force: true, timeout: 2000 });
    await page.mouse.down();
  },
  open: async (page, h) => h.evaluate((el) => {
    if (el.tagName === 'DETAILS') el.open = true;
    else if (el.hasAttribute('popover')) el.showPopover();
    else if (el.tagName === 'DIALOG') el.showModal();
    else el.click();
  }),
};

const UNDO = {
  hover: async (page) => page.mouse.move(-1, -1),
  focus: async (page, h) => h.evaluate((el) => el.blur()),
  active: async (page) => {
    await page.mouse.move(-1, -1);
    await page.mouse.up();
  },
  open: async (page, h) => h.evaluate((el) => {
    if (el.tagName === 'DETAILS') el.open = false;
    else if (el.hasAttribute('popover')) el.hidePopover();
    else if (el.tagName === 'DIALOG') el.close();
    else el.click();
  }),
};

/** In the page: a line for each part on show, how it is painted. */
function painted() {
  const LOOKS = ['color', 'backgroundColor', 'backgroundImage',
    'borderTopColor', 'borderTopWidth', 'borderBottomColor',
    'borderBottomWidth', 'outlineColor', 'outlineStyle', 'outlineWidth',
    'boxShadow', 'opacity', 'transform', 'textDecorationLine',
    'textDecorationColor', 'fontWeight', 'fontSize', 'filter'];
  const out = [];
  [...document.querySelectorAll('body *')].forEach((el, n) => {
    if (!el.checkVisibility({ visibilityProperty: true,
      opacityProperty: true })) return;
    const own = [...el.childNodes].filter((c) => c.nodeType === 3)
      .map((c) => c.data.trim()).join(' ');
    for (const pseudo of [null, '::before', '::after']) {
      const s = getComputedStyle(el, pseudo);
      if (pseudo && s.content === 'none') continue;
      out.push([n, el.tagName, pseudo, pseudo ? s.content : own,
        el.getAttribute('src'), ...LOOKS.map((k) => s[k])].join('|')
        .replaceAll(location.origin, ''));
    }
  });
  return out;
}

/** In the page: where the links on show go. */
function linksOf() {
  return [...document.querySelectorAll('a[href],area[href]')]
    .filter((a) => a.checkVisibility({ visibilityProperty: true,
      opacityProperty: true }))
    .map((a) => a.href.replace(location.origin, ''));
}

/** { found: [{ name, hash, shot }], links, over } of the states that show
 * something the page at rest does not; `shot(n)` names the n-th file. */
export async function statesOf({ page, quiet }, shot) {
  const found = [];
  const links = [];
  const done = new Set();
  const picture = async (path) => {
    await quiet();
    return page.screenshot({ animations: 'disabled', path });
  };
  let tried = 0;
  for (const { how, selector } of await page.evaluate(targetsOf)) {
    const parts = await page.$$(selector).catch(() => []);
    for (const h of parts) {
      if (tried >= TRIES) return { found, links, over: true };
      if (how !== 'open' && !await h.isVisible()) continue;
      const kind = `${how} ${await h.evaluate(kindOf)}`;
      if (how !== 'open' && done.has(kind)) continue;
      done.add(kind);
      tried += 1;
      // mid screen, so that what drops from it is in the picture
      await h.evaluate((el) => el.scrollIntoView({
        block: 'center', behavior: 'instant' }));
      await page.mouse.move(-1, -1);
      const rest = new Set(await page.evaluate(painted));
      const atRest = new Set(await page.evaluate(linksOf));
      const url = page.url();
      await DO[how](page, h);
      await quiet();
      links.push(...(await page.evaluate(linksOf))
        .filter((x) => !atRest.has(x)));
      const now = (await page.evaluate(painted)).filter((x) => !rest.has(x));
      const file = shot(found.length);
      const seen = now.length ? sha(await picture(file)) : undefined;
      await UNDO[how](page, h);
      if (page.url() !== url) throw new Error(`${selector} left the page`);
      // and only what can be seen counts; it is told apart by what the
      // browser paints, for pixels shift from one look to the next
      if (seen && seen !== sha(await picture())) {
        found.push({ name: `${how} ${selector}`, shot: file,
          // without each part's number: one added unseen moves them all
          hash: sha(JSON.stringify(now.map((x) => x.slice(x.indexOf('|'))))) });
      }
    }
  }
  return { found, links, over: false };
}
