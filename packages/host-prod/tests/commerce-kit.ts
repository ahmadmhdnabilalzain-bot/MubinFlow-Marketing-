// A made-up client with a booking page and a shop on an empty host.
import { expect } from "vitest";
import {
  commerceDoor, commerceSweep, ownerLists, saveSettings, type CommerceDeps,
} from "../src";
import { freshDb, hand, host } from "./kit";

export const CLIENT = "demo-bakery";
export const MONDAY = Date.parse("2026-12-07T09:00:00+04:00");
export const HOUR = 3_600_000;
export const open = { "1": [{ from: "09:00", to: "12:00" }],
  "2": [{ from: "09:00", to: "12:00" }] };
export const settings = (o: { account?: string; stock?: number;
  fee?: number; hours?: object } = {}) => ({
  booking: { service: { en: "Consultation", ar: "استشارة" },
    open: o.hours ?? open, closed: [], durationMin: 60, bufferMin: 0 },
  shop: { seller: "Demo Bakery", vat: "included", products: [{ id: "cake",
    name: { en: "Date cake", ar: "كعكة" }, priceFils: 5000,
    stock: o.stock ?? 50 }], delivery: { dubai: o.fee ?? 1500 },
  returns: { en: "7 days.", ar: "٧ أيام.", windowDays: 7 },
  ...(o.account ? { account: o.account } : {}) },
});

export async function world(deps: CommerceDeps = {},
  o: Parameters<typeof settings>[0] = {}, origin = "https://app.example.ae") {
  const now = hand(MONDAY - 20 * HOUR);
  const h = await host(await freshDb(), { now },
    origin ? { app: { origin } } : {});
  await h.db.query("select 1");
  expect(await saveSettings(h, CLIENT, settings(o))).toEqual({ ok: true });
  const door = commerceDoor(h, deps);
  const call = async (path: string, form?: Record<string, string>,
    ip = "9.9.9.9") => {
    const r = await door(new Request(`http://x/site/${CLIENT}/${path}`,
      form ? { method: "POST", body: new URLSearchParams(form) } : {}),
    CLIENT, path.split("/"), { ip });
    return { status: r.status, text: await r.text() };
  };
  const mail = async () => (await h.db.query("select key, value from "
    + "host_kv where area = 'outbox'")).rows.map((r) => ({
    key: String(r.key), ...JSON.parse(String(r.value)) }));
  const lists = () => ownerLists(h, CLIENT);
  const sweep = () => commerceSweep(h, deps);
  const slots = async () => [...(await call("book")).text
    .matchAll(/name="start" value="(\d+)"/g)].map((m) => m[1]!);
  return { h, now, call, mail, lists, sweep, slots };
}

let n = 0;
export const orderId = () =>
  `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
export const buyer = (over: Record<string, string> = {}) => ({
  order: orderId(), name: "Sample Buyer", phone: "+971501234567",
  emirate: "dubai", address: "Villa 1, Al Wasl", email: "b@example.ae",
  qty_cake: "1", ...over });
export const who = { name: "Sample Visitor", contact: "v@example.ae" };
