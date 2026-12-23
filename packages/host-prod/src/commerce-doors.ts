// The public doors of a client's booking page and shop. Anyone may ask;
// every post is counted per address and per client, and a field no
// person fills turns a program away.
import type { ProdHost } from "./build";
import { bookPage, tokenPage } from "./commerce-booking-door";
import { lookFrom, lookOf } from "./commerce-look";
import { originOf } from "./commerce-booking";
import { confirmByLink } from "./commerce-confirm";
import { shopEvent } from "./commerce-events";
import { fromOf } from "./commerce-guard";
import {
  confirmPage, langFor, note, say, type Ctx,
} from "./commerce-pages";
import { readSettings, type Saved } from "./commerce-settings";
import type { CommerceDeps } from "./commerce-shop";
import { orderPage, shopFront, shopPost } from "./commerce-shop-door";
import { TRAP } from "./commerce-trap";

const TEN = 10 * 60_000;
const PER_ADDRESS = 20;
/** Reads are counted too, at a kinder limit. */
const READS = 120;
const CLIENT = /^[a-z0-9][a-z0-9-]{0,63}$/;
/** A session event is a few thousand characters. */
const EVENT_MAX = 200_000;

/** Stripe's call to `shop/stripe`: its raw body and signature. It is
 * not a visitor, so it is not counted or given a page. */
async function eventDoor(h: ProdHost, deps: CommerceDeps, req: Request,
  client: string): Promise<Response> {
  const text = await req.text();
  if (!CLIENT.test(client) || text.length > EVENT_MAX) {
    return new Response(null, { status: 400 });
  }
  const status = await shopEvent(h, deps, client, text,
    req.headers.get("stripe-signature") ?? "");
  return new Response(null, { status });
}

async function body(req: Request): Promise<Record<string, string>> {
  const text = await req.text();
  return text.length > 20_000 ? {}
    : Object.fromEntries(new URLSearchParams(text));
}

async function route(h: ProdHost, deps: CommerceDeps, c: Ctx,
  client: string, s: Saved, path: string[], url: URL, from: string,
  form?: Record<string, string>): Promise<Response | null> {
  const [a, b, d] = path;
  if (s.booking && a === "book" && !b) {
    return bookPage(h, c, client, s, form, from);
  }
  if (s.booking && a === "booking" && b
    && (d === "change" || d === "cancel")) {
    return tokenPage(h, c, client, s, b, d, form);
  }
  if (a === "confirm" && (b === "order" || b === "booking") && d
    && path[3]) {
    const at = `${c.base}/${path.join("/")}`;
    if (!form) return confirmPage(c, at);
    const ok = await confirmByLink(h, client, b, d, path[3]);
    return note(c, say(c, "confirmAsk"), ok ? "confirmedThanks"
      : "closedPage", c.base, ok ? 200 : 404);
  }
  if (!s.shop || a !== "shop") return null;
  if (!b && !form) {
    return shopFront(h, deps, c, client, s, url.searchParams.get("add"));
  }
  if (b !== "order") return null;
  if (!d) return form ? shopPost(h, deps, c, client, s, form, from) : null;
  return form ? null : orderPage(h, c, client, s, d,
    url.searchParams.has("back") ? deps : undefined);
}

/** `path` is what follows /site/<client>/; `ip` is the caller's. */
export function commerceDoor(h: ProdHost, deps: CommerceDeps = {}) {
  return async (req: Request, client: string, path: string[],
    who: { ip: string; base?: string }): Promise<Response> => {
    if (req.method === "POST" && path.join("/") === "shop/stripe") {
      return eventDoor(h, deps, req, client);
    }
    const url = new URL(req.url);
    const form = req.method === "POST" ? await body(req) : undefined;
    const lang = langFor(form?.lang ?? url.searchParams.get("lang"));
    const c: Ctx = { lang, look: lookFrom("", {}, lang),
      nonce: req.headers.get("x-nonce") ?? "",
      base: who.base ?? `/site/${client}` };
    const gone = () => note(c, say(c, "back"), "closedPage", c.base, 404);
    const kind = form ? "" : "-get";
    // counted for each address only: a count for the whole client would
    // let one program shut every real buyer out
    if (await h.tries.hit(`commerce${kind}:${client}:${who.ip}`,
      form ? PER_ADDRESS : READS, TEN, h.time.ms())) {
      return note(c, say(c, "back"), "tooMany", c.base, 429);
    }
    const s = CLIENT.test(client) ? await readSettings(h, client) : undefined;
    // no links in mail can be right without the app's own address
    if (!s || !originOf(h)) return gone();
    c.look = await lookOf(h, client, s.shop?.seller
      ?? s.booking!.service[lang], lang);
    if (form && (form[TRAP] ?? "") !== "") return gone();
    const from = fromOf(client, who.ip);
    return await route(h, deps, c, client, s, path, url, from, form)
      ?? gone();
  };
}
