// What a pointer, a key or an opening brings up on a page (page-seen.mjs):
// each is done in turn, and a picture is kept of each that shows other than
// the page at rest.
import crypto from 'node:crypto';

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');
/** Parts tried on one view; past this the rest are not looked at. */
export const TRIES = 40;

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
      found[m[1].split('-')[0]].add(/[\s>+~]$|^$/.test(head)
        ? `${head}*` : head.trim());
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
  focus: async (page, h) => h.focus(),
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

/** [{ name, hash, shot }] of the states of the page that show something
 * the page at rest does not; `shot(n)` names the n-th picture's file. */
export async function statesOf({ page, quiet }, shot) {
  const found = [];
  const picture = async (path) => {
    await quiet();
    return page.screenshot({ fullPage: true, animations: 'disabled', path });
  };
  let tried = 0;
  // the page at rest, once for each place it is scrolled to
  const rests = new Map();
  for (const { how, selector } of await page.evaluate(targetsOf)) {
    const parts = await page.$$(selector).catch(() => []);
    for (const h of parts) {
      if (tried >= TRIES) return { found, over: true };
      if (how !== 'open' && !await h.isVisible()) continue;
      tried += 1;
      await h.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
      await page.mouse.move(-1, -1);
      const at = await page.evaluate(() => `${scrollX},${scrollY}`);
      if (!rests.has(at)) rests.set(at, sha(await picture()));
      const url = page.url();
      await DO[how](page, h);
      const file = shot(found.length);
      const hash = sha(await picture(file));
      await UNDO[how](page, h);
      if (page.url() !== url) throw new Error(`${selector} left the page`);
      if (hash !== rests.get(at)) {
        found.push({ name: `${how} ${selector}`, hash, shot: file });
      }
    }
  }
  return { found, over: false };
}
