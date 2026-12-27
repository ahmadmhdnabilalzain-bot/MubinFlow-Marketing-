// What a pointer, a key or an opening brings up on a page (page-seen.mjs):
// each is done in turn. Where the browser then paints something else, a
// picture of the screen is set against the one at rest: what shows no
// difference there is none. Two builds are compared by what was painted.
// Every part is tried and each different effect is shown once
// (page-seen-effects.mjs); a view with more than EFFECTS different ones
// cannot be told (page-seen.mjs).
import { effectOf, painted, partOf, sha } from './page-seen-effects.mjs';
import { groundOf } from './page-seen-ground.mjs';
import { walled } from './page-seen-walled.mjs';

/** Different effects shown on one view at most. */
export const EFFECTS = 200;

// parts a script may answer a pointer on, with no style rule to name them
const SCRIPTED = 'a[href], button, summary, [data-mf-over], [onmouseover], '
  + '[onmouseenter], [onpointerover], [onpointerenter]';

/** Run in every page before its own scripts: marks each part that listens
 * for a pointer coming over it. */
export const LISTENED = () => {
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function listen(type, ...rest) {
    if (/^(mouse|pointer)(over|enter)$/.test(type)
      && this instanceof Element) this.setAttribute('data-mf-over', '');
    return add.call(this, type, ...rest);
  };
};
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
  // openings first: the tries of a view are few, and they hide the most
  return [...['details', '[popover]', 'dialog', '[aria-expanded="false"]']
    .map((selector) => ({ how: 'open', selector })),
  ...['hover', 'focus', 'active'].flatMap((how) =>
    [...found[how]].map((selector) => ({ how, selector })))];
}

const sessions = new WeakMap();

/** Holds `:hover` on the part (or lets it go): a part that a hover moves
 * from under the pointer would else snap back before it is seen. */
async function hold(page, h, states) {
  if (!sessions.has(page)) {
    const made = await page.context().newCDPSession(page);
    await made.send('DOM.enable');
    await made.send('CSS.enable');
    sessions.set(page, made);
  }
  const cdp = sessions.get(page);
  await h.evaluate((el) => el.setAttribute('data-mf-held', ''));
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeId } = await cdp.send('DOM.querySelector', {
    nodeId: root.nodeId, selector: '[data-mf-held]' });
  await h.evaluate((el) => el.removeAttribute('data-mf-held'));
  // none for a part inside a shadow tree: the pointer alone tries it
  if (nodeId) {
    await cdp.send('CSS.forcePseudoState', { nodeId,
      forcedPseudoClasses: states });
  }
}

const DO = {
  hover: async (page, h) => {
    await h.hover({ force: true, timeout: 2000 });
    await hold(page, h, ['hover']);
  },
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
  hover: async (page, h) => {
    await hold(page, h, []);
    await page.mouse.move(-1, -1);
  },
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

/** Does `how` to the part; false where no pointer can get to it (parked
 * off the screen, as a skip link is): a visitor's cannot either. */
async function reached(how, page, h) {
  try {
    await DO[how](page, h);
    return true;
  } catch (e) {
    if (/outside of the viewport/.test(e.message)) return false;
    throw e;
  }
}

/** { found: [{ name, hash, shot }], over }: each different thing a part
 * of the page brings up that the page at rest does not show, with how many
 * parts do it; `shot(n)` names the n-th file. */
export async function statesOf({ page, quiet }, shot) {
  const groups = new Map();
  const tried = new Set();
  const picture = async (path) => {
    await quiet();
    return page.screenshot({ animations: 'disabled', path });
  };
  const shown = () => [...groups.values()].filter((g) => g.state);
  const more = (n) => (n > 1
    ? ` (and ${n - 1} more parts, the same effect)` : '');
  const untried = await walled(page);
  const found = () => shown().map(({ state, parts }) =>
    ({ ...state, name: `${state.name}${more(parts.size)}` }));
  // a file of the build nobody looked at is no page that can be told
  const shut = untried.find((u) => u.file);
  const done = (over) => ({ untried, found: found(), over: over ?? (shut
    && `a file not looked at (${shut.tag}: ${shut.file})`) });
  const targets = [...await page.evaluate(targetsOf),
    { how: 'hover', selector: SCRIPTED }];
  for (const { how, selector } of targets) {
    for (const h of await page.$$(selector).catch(() => [])) {
      if (how !== 'open' && !await h.isVisible()) continue;
      // mid screen, so that what drops from it is in the picture
      await h.evaluate((el) => el.scrollIntoView({
        block: 'center', behavior: 'instant' }));
      await page.mouse.move(-1, -1);
      const part = await h.evaluate(partOf);
      if (tried.has(`${how} ${part.n}`)) continue;
      tried.add(`${how} ${part.n}`);
      const before = await groundOf(page, h);
      const rest = await page.evaluate(painted);
      const url = page.url();
      if (!await reached(how, page, h)) continue;
      await quiet();
      const got = effectOf(how, part, rest, await page.evaluate(painted));
      // a ground that cannot be pictured is nobody else's
      // two are one only where their own pixels agree at rest and now: a
      // ground that cannot be pictured is nobody else's
      const now = got.changed.length ? await groundOf(page, h) : '';
      const sure = before !== undefined && now !== undefined;
      const key = sha(got.key + (sure ? `${before}>${now}` : part.n));
      const known = groups.get(key);
      known?.parts.add(part.n);
      const fresh = !known && got.changed.length > 0;
      const file = shot(shown().length);
      const seen = fresh ? sha(await picture(file)) : undefined;
      await UNDO[how](page, h);
      if (page.url() !== url) throw new Error(`${selector} left the page`);
      if (!fresh) continue;
      // what a script changed and left changed was brought up all the same
      const left = effectOf(how, part, rest, await page.evaluate(painted));
      // and only what can be seen counts; it is told apart by what the
      // browser paints, for pixels shift from one look to the next
      const state = seen !== sha(await picture()) || left.key === got.key
        ? { name: `${how} ${selector}`, shot: file, hash: got.hash }
        : undefined;
      if (state && shown().length >= EFFECTS) {
        return done('more different effects than can be shown');
      }
      groups.set(key, { state, parts: new Set([part.n]) });
    }
  }
  return done(undefined);
}
