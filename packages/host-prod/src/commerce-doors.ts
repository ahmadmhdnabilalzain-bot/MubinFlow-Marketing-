// The public doors of a client's booking page and shop. Anyone may ask;
// every post is counted per address and per client, and a field no
// person fills turns a program away.
import type { ProdHost } from "./build";
import { bookPage, tokenPage } from "./commerce-booking-door";
import { lookFrom, lookOf } from "./commerce-look";
import { langFor, note, say, type Ctx } from "./commerce-pages";
import { readSettings, type Saved } from "./commerce-settings";
import type { CommerceDeps } from "./commerce-shop";
import { orderPage, shopFront, shopPost } from "./commerce-shop-door";
import { TRAP } from "./commerce-trap";

const TEN = 10 * 60_000;
const PER_ADDRESS = 20, PER_CLIENT = 200;
/** Reads are counted too, at a kinder limit. */
const READS = 120, CLIENT_READS = 2000;
const CLIENT = /^[a-z0-9][a-z0-9-]{0,63}$/;

async function body(req: Request): Promise<Record<string, string>> {
  const text = await req.text();
  return text.length > 20_000 ? {}
    : Object.fromEntries(new URLSearchParams(text));
}

async function route(h: ProdHost, deps: CommerceDeps, c: Ctx,
  client: string, s: Saved, path: string[], url: URL,
  form?: Record<string, string>): Promise<Response | null> {
  const [a, b, d] = path;
  if (s.booking && a === "book" && !b) {
    return bookPage(h, c, client, s, form);
  }
  if (s.booking && a === "booking" && b
    && (d === "change" || d === "cancel")) {
    return tokenPage(h, c, client, s, b, d, form);
  }
  if (!s.shop || a !== "shop") return null;
  if (!b && !form) {
    return shopFront(h, deps, c, client, s, url.searchParams.get("add"));
  }
  if (b !== "order") return null;
  if (!d) return form ? shopPost(h, deps, c, client, s, form) : null;
  return form ? null : orderPage(h, c, client, s, d);
}

/** `path` is what follows /site/<client>/; `ip` is the caller's. */
export function commerceDoor(h: ProdHost, deps: CommerceDeps = {}) {
  return async (req: Request, client: string, path: string[],
    who: { ip: string; base?: string }): Promise<Response> => {
    const url = new URL(req.url);
    const form = req.method === "POST" ? await body(req) : undefined;
    const lang = langFor(form?.lang ?? url.searchParams.get("lang"));
    const c: Ctx = { lang, look: lookFrom("", {}, lang),
      nonce: req.headers.get("x-nonce") ?? "",
      base: who.base ?? `/site/${client}` };
    const gone = () => note(c, say(c, "back"), "closedPage", c.base, 404);
    const kind = form ? "" : "-get";
    const mine = await h.tries.hit(`commerce${kind}:${client}:${who.ip}`,
      form ? PER_ADDRESS : READS, TEN, h.time.ms());
    const all = mine ? 0 : await h.tries.hit(`commerce${kind}:${client}`,
      form ? PER_CLIENT : CLIENT_READS, TEN, h.time.ms());
    if (mine || all) {
      return note(c, say(c, "back"), "tooMany", c.base, 429);
    }
    const s = CLIENT.test(client) ? await readSettings(h, client) : undefined;
    if (!s) return gone();
    c.look = await lookOf(h, client, s.shop?.seller
      ?? s.booking!.service[lang], lang);
    if (form && (form[TRAP] ?? "") !== "") return gone();
    return await route(h, deps, c, client, s, path, url, form) ?? gone();
  };
}
