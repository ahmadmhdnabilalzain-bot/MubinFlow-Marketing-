// In-page scripts as plain strings: a bundler's name helpers cannot
// break them when Playwright serialises them into the page.

/** Helpers every script uses: stable keys and a short description. */
export const HELPERS = `(() => {
  if (window.__a) return;
  const ids = new WeakMap(); let n = 0;
  const key = (e) => { if (!ids.has(e)) ids.set(e, ++n); return ids.get(e); };
  const desc = (e) => {
    if (!e || !e.tagName) return "(none)";
    let s = e.tagName.toLowerCase();
    if (e.id) s += "#" + e.id;
    else if (typeof e.className === "string" && e.className.trim())
      s += "." + e.className.trim().split(/\\s+/)[0];
    const t = (e.getAttribute("aria-label") || e.textContent || "")
      .trim().replace(/\\s+/g, " ").slice(0, 30);
    return t ? s + ' "' + t + '"' : s;
  };
  const index = (e) => [...document.querySelectorAll("*")].indexOf(e);
  const shown = (e) => { const r = e.getBoundingClientRect();
    const c = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && c.visibility !== "hidden"; };
  window.__a = { key, desc, index, shown };
  const s = document.createElement("style");
  s.textContent = "*{transition:none!important}";
  document.addEventListener("DOMContentLoaded",
    () => document.head.appendChild(s));
})();`;

export const RESET = `(() => { const e = document.activeElement;
  if (e && e.blur) e.blur(); window.scrollTo(0, 0); })()`;

export const FOCUS_INFO = `(() => { const A = window.__a;
  const e = document.activeElement;
  if (!e || e === document.body || e === document.documentElement)
    return { body: true };
  const r = e.getBoundingClientRect();
  return { body: false, key: A.key(e), element: A.desc(e),
    tag: e.tagName.toLowerCase(), top: r.top + window.scrollY,
    left: r.left + window.scrollX,
    dir: getComputedStyle(e).direction,
    dom: A.index(e), tabindex: e.tabIndex };
})()`;

/** Style on focus, then off focus, then focus again. */
export const FOCUS_SIG = `(() => { const e = document.activeElement;
  const sig = () => { const c = getComputedStyle(e);
    return { os: c.outlineStyle, ow: c.outlineWidth, oc: c.outlineColor,
      bs: c.boxShadow, bg: c.backgroundColor, fg: c.color,
      bc: c.borderTopColor, td: c.textDecorationLine }; };
  const on = sig(); e.blur(); const off = sig(); e.focus();
  return { on, off };
})()`;

export const TABBABLE = `(() => { const A = window.__a;
  // A radio group is one stop: the checked radio, else the first.
  const stop = (e) => { if (e.type !== "radio" || !e.name) return true;
    const g = [...document.querySelectorAll('input[type=radio]')]
      .filter((r) => r.name === e.name && r.form === e.form);
    const on = g.find((r) => r.checked);
    return e === (on || g[0]); };
  const q = 'a[href],button,input:not([type=hidden]),select,textarea,'
    + 'summary,[tabindex],[contenteditable=""],[contenteditable="true"]';
  return [...document.querySelectorAll(q)].filter((e) =>
    !e.disabled && e.tabIndex >= 0 && !e.closest("[inert]")
    && A.shown(e) && stop(e)).map((e) => ({ key: A.key(e),
    element: A.desc(e) }));
})()`;
