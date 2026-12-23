// The public booking routes under /site/<client>/.
import type { ProdHost } from "./build";
import { randomUUID } from "node:crypto";
import { storedBookings, when } from "@payroll/marketing-site-booking";
import { cancelOrAsk } from "./calendar-sync";
import {
  bookingOf, linksOf, originOf, said, tellBooking,
} from "./commerce-booking";
import { bookingsFull, contactOk, plainWords } from "./commerce-guard";
import { esc } from "@payroll/marketing-site-shop";
import {
  cancelPage, note, page, say, slotsPage, type Ctx,
} from "./commerce-pages";
import type { Saved } from "./commerce-settings";

const DAY = 86_400_000;

const freeOf = (h: ProdHost, client: string, s: Saved) =>
  bookingOf(h, client, s).slots(h.time.ms(), h.time.ms() + 14 * DAY);

const refusedKey = (code: string) =>
  code === "clash" || code === "outside-hours" || code === "too-soon"
    ? "taken" : "badForm";

export async function bookPage(h: ProdHost, c: Ctx, client: string,
  s: Saved, form?: Record<string, string>, from = ""): Promise<Response> {
  const at = `${c.base}/book`, title = s.booking!.service[c.lang];
  if (!form) {
    return slotsPage(c, s, at, await freeOf(h, client, s), false);
  }
  const name = (form.name ?? "").trim();
  const contact = (form.contact ?? "").trim();
  if (name.length > 120 || contact.length > 120 || !plainWords(name)
    || !contactOk(contact)) return note(c, title, "badForm", at, 400);
  const svc = bookingOf(h, client, s);
  if (bookingsFull(await svc.all(), contact, from, h.time.ms())) {
    return note(c, title, "tooMany", at, 429);
  }
  const r = await svc.book({ start: Number(form.start), name, contact,
    lang: c.lang });
  // a silent calendar holds the booking; it is never refused for that
  if (!r.ok && r.code !== "hold") {
    return note(c, title, refusedKey(r.code), at, 409);
  }
  const key = randomUUID();
  const held = { ...r.booking, confirmKey: key, from,
    madeAt: h.time.ms() };
  await storedBookings(h.ports.store, client).swap(held, r.booking);
  await tellBooking(h, client, r.ok ? "confirmed" : "held", held,
    linksOf(h, client, held),
    `${originOf(h)}/site/${client}/confirm/booking/${held.id}/${key}`);
  return doneNote(c, title, `${when(held, c.lang)}\n${
    say(c, "confirmNote")}`, true);
}

const doneNote = (c: Ctx, title: string, body: string, pay: boolean) =>
  page(c, title, `<p role="status" dir="auto" class="sum">${esc(body)
    .replace(/\n/g, "<br>")}</p>${pay
    ? `<p>${esc(say(c, "payArrival"))}</p>` : ""}`);

/** The change and cancel links of a booking message. */
export async function tokenPage(h: ProdHost, c: Ctx, client: string,
  s: Saved, token: string, act: string, form?: Record<string, string>):
Promise<Response> {
  const svc = bookingOf(h, client, s), title = s.booking!.service[c.lang];
  const b = await svc.lookup(token);
  if (!b) return note(c, title, "closedPage", `${c.base}/book`, 404);
  const at = `${c.base}/booking/${token}/${act}`;
  if (b.status === "cancelled") {
    return doneNote(c, title, say(c, "site-booking.cancelledSubject"),
      false);
  }
  if (b.cancelAsked) return note(c, title, "cancelWaiting", c.base);
  if (b.start <= h.time.ms()) {
    return note(c, title, "passed", `${c.base}/book`, 409);
  }
  if (!form) {
    return act === "cancel" ? cancelPage(c, at, b)
      : slotsPage(c, s, at, await freeOf(h, client, s), true);
  }
  if (act === "cancel") {
    const done = await cancelOrAsk(h, client, svc, token);
    if (done === "asked") return note(c, title, "cancelWaiting", c.base);
    return done === "cancelled"
      ? doneNote(c, title, say(c, "site-booking.cancelledSubject"), false)
      : note(c, title, refusedKey(done), at, 409);
  }
  const r = await said(h, client,
    await svc.change(token, Number(form.start)), "changed");
  if (!r.ok && r.code === "hold") {
    return note(c, title, "notMoved", at, 503);
  }
  return r.ok ? doneNote(c, title, r.message.body, true)
    : note(c, title, refusedKey(r.code), at, 409);
}
