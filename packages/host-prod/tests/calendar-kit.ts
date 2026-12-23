// A client with a booking page on a real database whose calendars are
// the local stand-ins; `restart` is a new server process on the same
// database.
import { expect } from "vitest";
import {
  calendarComplete, calendarSignIn, commerceDoor, commerceSweep,
  ownerLists, saveSettings, type ProdHost,
} from "../src";
import { calendars } from "./calendar-standin";
import { CLIENT, HOUR, MONDAY, settings, who } from "./commerce-kit";
import { ENV, FULL, freshDb, hand, host } from "./kit";

export const SESSION = "session-of-a-client-person";
const APPS = { G_ID: "google-id-0001", G_SECRET: "google-secret-0001",
  M_ID: "outlook-id-0001", M_SECRET: "outlook-secret-0001" };
const CONFIG = { app: { origin: "https://app.example.ae" },
  secrets: { ...FULL.secrets, "g-id": "G_ID", "g-secret": "G_SECRET",
    "m-id": "M_ID", "m-secret": "M_SECRET" },
  calendars: {
    google: { idSecret: "g-id", secretSecret: "g-secret" },
    outlook: { idSecret: "m-id", secretSecret: "m-secret" } } };

export async function calendarWorld() {
  const now = hand(MONDAY - 20 * HOUR);
  const db = await freshDb(), cals = calendars();
  const start = () => host(db, { now, calendarHttp: cals.http,
    env: { ...ENV, ...APPS } }, CONFIG);
  let h: ProdHost = await start();
  expect(await saveSettings(h, CLIENT, settings())).toEqual({ ok: true });
  expect((await h.ports.store.create(CLIENT, "signup-account", {
    client: CLIENT, business: "Demo Bakery", email: "owner@example.ae",
    createdAt: h.time.iso() })).ok).toBe(true);
  const call = async (path: string, form?: Record<string, string>) => {
    const r = await commerceDoor(h)(new Request(
      `http://x/site/${CLIENT}/${path}`, form ? { method: "POST",
        body: new URLSearchParams(form) } : {}),
    CLIENT, path.split("/"), { ip: "9.9.9.9" });
    return { status: r.status, text: await r.text() };
  };
  const slots = async () => [...(await call("book")).text
    .matchAll(/name="start" value="(\d+)"/g)].map((m) => Number(m[1]));
  /** As the settings screen does it: away to the provider and back. */
  const link = async (p: "google" | "outlook") => {
    const to = await calendarSignIn(h, CLIENT, p, SESSION);
    const state = new URL(to!).searchParams.get("state")!;
    return calendarComplete(h, CLIENT, p, SESSION,
      { state, code: `${p}-code` });
  };
  const book = (at: number, more: Record<string, string> = {}) =>
    call("book", { start: String(at), ...who, ...more });
  const mail = async () => (await h.db.query("select value from host_kv "
    + "where area = 'outbox'")).rows.map((r) =>
    JSON.parse(String(r.value)) as { to: string; subject: string;
      en: string });
  return { cals, now, call, slots, link, book, mail,
    host: () => h, restart: async () => { h = await start(); },
    sweep: () => commerceSweep(h),
    bookings: async () => (await ownerLists(h, CLIENT)).bookings };
}
export type World = Awaited<ReturnType<typeof calendarWorld>>;
