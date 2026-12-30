// What each service's own pages file before the client pays, and what
// the run leaves behind, for the weekly six-order run.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect } from "vitest";
import {
  confirmSocialBrief, openSocialOrder, recordSearchStep, startSearchOrder,
} from "@payroll/marketing-worker-service";
import { queuedMessages }
  from "../../worker-service/src/client-messages";
import { agreedYes } from "./ads-agreed";
import { adsFormStore } from "../src/ads-form";
import { pgRecords } from "../src/kv";
import { writeSearchForm } from "../src/search-form";
import { writeSocialForm } from "../src/social-form";
import { briefChat } from "../../../tests/journeys/website-wire";
import { CLIENT } from "./kit";
import type { world } from "./order-world";

type Paying = Parameters<NonNullable<Parameters<typeof world>[3]>>[0];
type Ran = Awaited<ReturnType<typeof world>>;

export const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "six-"));

/** The host's folders, each new for one order. */
export function folders() {
  const d = tmp();
  const dir = (n: string) => {
    fs.mkdirSync(path.join(d, n));
    return path.join(d, n);
  };
  return { MARKETING_ORDERS_DIR: dir("orders"), MF_JOBS_ROOT: dir("jobs"),
    MARKETING_SOCIAL: "on",
    MARKETING_SOCIAL_DIR: dir("social"),
    MARKETING_SEARCH_OUT: dir("search"),
    MARKETING_BUILDS_DIR: dir("builds") };
}

const at = () => new Date().toISOString();

/** The logo form's signed intake. */
const logoIntake = async (w: Paying) => {
  const kept = await w.h.ports.store.create(CLIENT, "intake-chat", {
    client: CLIENT, service: "logo-identity", order: w.order,
    status: "handed-over", sector: "food-drink", scenario: null,
    turns: [], brief: {}, briefVersion: 1, uploads: [], study: null,
    ready: true, startedAt: at(),
    floor: { names: { value: "Demo Bakery", at: at() },
      feel: { value: "warm", at: at() },
      usages: { value: "Shop sign, boxes", at: at() } } } as never);
  expect(kept).toMatchObject({ ok: true });
};

const social = async (w: Paying) => {
  const r = pgRecords(w.h.db, w.h.time.iso);
  await openSocialOrder(r, { client: CLIENT, order: w.order,
    business: "Demo Bakery", count: 1, regulated: false });
  await confirmSocialBrief(r, CLIENT, w.order, { languages: ["en"],
    business: "Demo Bakery", sector: "bakery", goals: "orders",
    tone: "warm" } as never);
  const form = await writeSocialForm(r, CLIENT, w.order, { platforms: [
    { platform: "instagram", handle: "demo.bakes" }], goal: "orders",
  package: 1, languages: ["en"] });
  expect(form).toMatchObject({ ok: true });
  // the app's form page puts the package on the order (4vf)
  const o = (await w.s.book.order(CLIENT, w.order))!;
  await w.s.book.saveOrder({ ...o, package: 1 });
};

const search = async (w: Paying) => {
  const r = pgRecords(w.h.db, w.h.time.iso);
  // the app's form page files this before the till (5dp)
  expect(await writeSearchForm(r, CLIENT, w.order, { site:
    "https://demo.example/", sector: "food", areas: ["dubai"],
  goals: ["calls"], languages: ["en"] })).toMatchObject({ ok: true });
  await startSearchOrder(r, CLIENT, w.order, "https://demo.example/",
    false, undefined, ["en"]);
  await recordSearchStep(r, CLIENT, w.order, "brief");
  await recordSearchStep(r, CLIENT, w.order, "readback", "chat");
};

const ads = async (w: Paying) => {
  const saved = await adsFormStore(w.h.db, w.h.time.iso)
    .save(CLIENT, w.order, { platforms: [{ platform: "meta",
      adAccount: null }], goal: "enquiries", emirates: ["dubai"],
    languages: ["english"], monthlyAdBudgetAed: 3000, tier: "start",
    accounts: { "meta-page": "yes" },
    destination: { kind: "instant-form", pageId: "100200300",
      formId: "400500600", link: "https://demo.example/enquire" } });
  expect(saved).toMatchObject({ ok: true });
  // the client's yes to the budget, or no payment page is opened
  await agreedYes(w.h, w.order, 3000);
};

export const BEFORE: Record<string, (w: Paying) => Promise<unknown>> = {
  // the real chat to the signed hand-over, with a scripted agent
  website: async (w) => {
    const { handed } = await briefChat(w as never, CLIENT, w.order, "en");
    expect(handed).toMatchObject({ ok: true });
  },
  "logo-identity": logoIntake,
  "organic-social": social,
  "search-optimisation": search,
  "paid-social": ads,
};

/** What the database holds after the run, in words. */
export async function seen(w: Ran) {
  const q = async (sql: string) => (await w.h.db.query(sql)).rows;
  const units = await q("select kind, state from queue_units "
    + "order by seq");
  const docs = await w.h.ports.store.list(CLIENT, "document", () => true);
  const made = (docs.ok ? docs.records : []).map((r) => r.record.envelope)
    .filter((e) => e.artifact !== "client-brief")
    .map((e) => `${e.artifact} (${e.status})`);
  const team = (await q("select value from host_kv where area = "
    + "'svc/senior-queue'")).map((r) => JSON.parse(String(r["value"])) as
    { kind: string; status: string }).map((m) => `${m.kind} (${m.status})`);
  const told = await queuedMessages(pgRecords(w.h.db, w.h.time.iso),
    CLIENT);
  return { units, made, team, told: told.map((m) => m.en) };
}
