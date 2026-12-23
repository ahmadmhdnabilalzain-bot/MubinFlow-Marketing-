// The public booking routes under /site/<client>/.
import type { ProdHost } from "./build";
import { bookingOf, said } from "./commerce-booking";
import {
  cancelPage, note, say, slotsPage, type Ctx,
} from "./commerce-pages";
import type { Saved } from "./commerce-settings";

const DAY = 86_400_000;
const MOST = 60;

const freeOf = async (h: ProdHost, client: string, s: Saved) =>
  (await bookingOf(h, client, s).slots(h.time.ms(), h.time.ms() + 14 * DAY))
    .slice(0, MOST);

const refusedKey = (code: string) =>
  code === "clash" || code === "outside-hours" || code === "too-soon"
    ? "taken" : "badForm";

export async function bookPage(h: ProdHost, c: Ctx, client: string,
  s: Saved, form?: Record<string, string>): Promise<Response> {
  const at = `${c.base}/book`, title = s.booking!.service[c.lang];
  if (!form) {
    return slotsPage(c, s, at, await freeOf(h, client, s), false);
  }
  if ((form.name ?? "").length > 120 || (form.contact ?? "").length > 120) {
    return note(c, title, "badForm", at, 400);
  }
  const r = await said(h, client, await bookingOf(h, client, s).book({
    start: Number(form.start), name: form.name ?? "",
    contact: form.contact ?? "", lang: c.lang }), "confirmed");
  if (!r.ok) return note(c, title, refusedKey(r.code), at, 409);
  return doneNote(c, title, r.message.body);
}

const doneNote = (c: Ctx, title: string, body: string) =>
  new Response((
    `<!doctype html><html lang="${c.lang}" dir="${
      c.lang === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>${escape(title)}</title></head><body><h1>${escape(title)}`
    + `</h1><p role="status" dir="auto">${escape(body)
      .replace(/\n/g, "<br>")}</p><p>${escape(say(c, "payArrival"))}</p>`
    + `</body></html>`), { headers: {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store" } });

const escape = (s: string) => s.replace(/[&<>"]/g, (x) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]!);

/** The change and cancel links of a booking message. */
export async function tokenPage(h: ProdHost, c: Ctx, client: string,
  s: Saved, token: string, act: string, form?: Record<string, string>):
Promise<Response> {
  const svc = bookingOf(h, client, s), title = s.booking!.service[c.lang];
  const b = await svc.lookup(token);
  if (!b) return note(c, title, "closedPage", `${c.base}/book`, 404);
  const at = `${c.base}/booking/${token}/${act}`;
  if (b.status === "cancelled") {
    return doneNote(c, title, say(c, "site-booking.cancelledSubject"));
  }
  if (!form) {
    return act === "cancel" ? cancelPage(c, at, b)
      : slotsPage(c, s, at, await freeOf(h, client, s), true);
  }
  const r = act === "cancel"
    ? await said(h, client, await svc.cancel(token), "cancelled")
    : await said(h, client, await svc.change(token, Number(form.start)),
      "changed");
  return r.ok ? doneNote(c, title, r.message.body)
    : note(c, title, refusedKey(r.code), at, 409);
}
