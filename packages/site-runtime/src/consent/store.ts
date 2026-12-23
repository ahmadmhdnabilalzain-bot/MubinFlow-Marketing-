// The browser side of the consent state: a cookie, a change event and
// a gate for tag scripts. One store per page.
import {
  COOKIE_NAME, consentMode, decode, encode, undecided, allows,
  type Category, type ConsentState,
} from "./state";

export const EVENT = "mf:consent";
const YEAR = 60 * 60 * 24 * 182;

export interface Store {
  get(): ConsentState;
  set(s: ConsentState): void;
  allows(c: Category): boolean;
  subscribe(fn: (s: ConsentState) => void): () => void;
}

function readCookie(doc: Document): string | null {
  for (const p of doc.cookie.split(";")) {
    const i = p.indexOf("=");
    if (i > 0 && p.slice(0, i).trim() === COOKIE_NAME) {
      return p.slice(i + 1).trim();
    }
  }
  return null;
}

export function createStore(doc: Document = document): Store {
  let state = decode(readCookie(doc));
  const subs = new Set<(s: ConsentState) => void>();
  const store: Store = {
    get: () => state,
    allows: (c) => allows(state, c),
    set(s) {
      state = s;
      const secure = doc.location.protocol === "https:" ? ";Secure" : "";
      doc.cookie = `${COOKIE_NAME}=${encode(s)};Path=/;Max-Age=${YEAR};`
        + `SameSite=Lax${secure}`;
      for (const f of subs) f(s);
      doc.dispatchEvent(new CustomEvent(EVENT, { detail: s }));
    },
    subscribe(fn) { subs.add(fn); return () => { subs.delete(fn); }; },
  };
  return store;
}

/** Withdraws everything but the necessary, e.g. from a footer link. */
export function reset(store: Store): void {
  const s = undecided();
  store.set(s);
}

/** Pushes the consent-mode defaults and every later change to
 * `window.dataLayer`, in the order Google tags expect. */
export function syncConsentMode(store: Store,
  win: Window & { dataLayer?: unknown[] } = window): () => void {
  const dl = (win.dataLayer ??= []);
  // Google tags read a command only as an `arguments` object, as
  // their own gtag() queues it; a plain array is passed over.
  function queue(..._command: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    dl.push(arguments);
  }
  const push = (cmd: string, s: ConsentState) =>
    queue("consent", cmd, consentMode(s));
  push("default", undecided());
  if (store.get().decided) push("update", store.get());
  return store.subscribe((s) => push("update", s));
}

/** Runs `<script type="text/plain" data-consent="analytics">` tags only
 * once their category is allowed, and never twice. */
export function gateScripts(store: Store,
  doc: Document = document): () => void {
  const run = () => {
    const nodes = doc.querySelectorAll<HTMLScriptElement>(
      'script[type="text/plain"][data-consent]');
    for (const old of nodes) {
      const c = old.dataset.consent as Category;
      if (!store.allows(c)) continue;
      const live = doc.createElement("script");
      for (const a of old.attributes) {
        if (a.name !== "type" && a.name !== "data-consent") {
          live.setAttribute(a.name, a.value);
        }
      }
      live.text = old.text;
      old.replaceWith(live);
    }
  };
  run();
  return store.subscribe(run);
}
