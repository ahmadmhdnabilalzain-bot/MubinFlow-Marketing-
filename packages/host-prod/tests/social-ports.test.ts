// The social content order on the production host (LEDGER 4re, 4qx,
// 4ry): the order machine runs on the clock's jobs table with its facts
// read from the sign-up book and the client-brief document, and the
// client's acts (the app's own act source) reach it. SOC-07, 11, 12.
import { made } from "./social-made";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  JOBS, recordSocialAct, socialOrderJobs, type SocialPiece,
  type SocialSeams,
} from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { briefOfBody, briefOfBook, socialBookPorts } from "../src/social-ports";
import { CLIENT, type host } from "./kit";
import { pay, world } from "./social-world";
import { deliver } from
  "../../worker-service/tests/sender-kit";

const FOLDER = fs.mkdtempSync(path.join(os.tmpdir(), "sf-"));
process.env["MARKETING_SERVICE_FOLDER"] = FOLDER;
const T0 = Date.parse("2026-12-21T08:00:00Z");
const HOUR = 3_600_000;
const iso = (h: number) => new Date(T0 + h * HOUR).toISOString();
const piece = (id: string): SocialPiece => ({ id, kind: "post",
  platform: "instagram", day: "2026-12-28", files: [`${id}.png`],
  standIn: false, caption: { en: `Bread ${id}` } });

function seams() {
  const calls = { make: 0, revise: [] as string[], deliver: 0 };
  const s: SocialSeams = {
    makeSet: async (_c, _o, n, _at, _day, mix) => { calls.make++;
      return { ok: true, pieces: made(n, mix, piece) }; },
    senior: async () => ({ ok: true }),
    repair: async (_c, _o, p) => p,
    revise: async (_c, _o, p, req) => { calls.revise.push(req); return p; },
    deliver: async () => { calls.deliver++; return { ok: true,
      ref: "zips/x.zip", sha256: "a".repeat(64) }; } };
  return { s, calls };
}

const job = JOBS.find((j) => j.id === "social-order")!;
const clock = (h: Awaited<ReturnType<typeof host>>, k: SocialSeams) => {
  const env = jobsEnv(h, { env: {}, social: k as never }, "w");
  // the mail sender stands in: what a tick queued has gone by its end
  return async (at: string) => {
    const out = await socialOrderJobs(env as never, job, CLIENT, at,
      "Asia/Dubai");
    await deliver(pgRecords(h.db, h.time.iso), at);
    return out;
  };
};
// the acts are filed where the app on this host files them
const act = (w: Awaited<ReturnType<typeof world>>,
  a: Parameters<typeof recordSocialAct>[3], at: string) => recordSocialAct(
  pgRecords(w.h.db, w.h.time.iso), CLIENT, w.order, a, at);

describe("SOC-07: facts come from the sign-up book and the brief", () => {
  it("reads the order, its brief, its payment and its size", async () => {
    const w = await world({ pay: true });
    const p = socialBookPorts(w.h);
    expect(await p.orders(CLIENT)).toEqual([w.order]);
    expect(await p.orders("someone-else")).toEqual([]);
    expect(await p.facts(CLIENT, w.order)).toMatchObject({
      briefConfirmed: true, paid: true, business: "Demo Bakery",
      regulated: true });
    expect((await p.facts(CLIENT, w.order)).count).toBeGreaterThan(0);
    await w.h.close();
  }, 60_000);
  it("planted: no signed brief, or no verified event, is not "
    + "confirmed or paid", async () => {
    const a = await world({ brief: false });
    const f = await socialBookPorts(a.h).facts(CLIENT, a.order);
    expect(f).toMatchObject({ briefConfirmed: false, paid: false });
    // a paid state typed onto the order, with no verified event
    const o = await a.h.ports.store.get(CLIENT, "signup-order", a.order);
    if (!o.ok) throw new Error("no order");
    await a.h.ports.store.replace(CLIENT, "signup-order",
      { ...o.record, state: "paid" }, o.version);
    expect((await socialBookPorts(a.h).facts(CLIENT, a.order)).paid)
      .toBe(false);
    await a.h.close();
  }, 60_000);
  it("the clock's jobs table runs it: nothing is made before the "
    + "payment, the first set is made after", async () => {
    const w = await world();
    const k = seams(), tick = clock(w.h, k.s);
    await tick(iso(0));
    expect(k.calls.make).toBe(0);
    await pay(w.h, w.s, w.order);
    await tick(iso(1));
    expect(k.calls.make).toBe(1);
    const rec = pgRecords(w.h.db, w.h.time.iso);
    expect((await rec.list<{ pieces: unknown[] }>("social-order"))[0]!
      .value.pieces.length).toBe(8);
    await w.h.close();
  }, 60_000);
});

const profile = (client: string) => ({ client, names: { en: "Demo Bakery",
  ar: "مخبز تجريبي" }, sector: "Food and beverage", regulated: { verdict:
  "not-regulated", value: false, source: "licence-activity",
  tableVersion: 1, sectors: [], decidedAt: "2026-12-06T09:00:00Z" },
languages: ["en", "ar"], links: [{ kind: "website",
  url: "https://demo.example" }], sample: true });

describe("SOC-07: the writer's brief is the signed document", () => {
  it("is read from the client-brief document; none signed, none read",
    async () => {
      const w = await world();
      const b = await briefOfBook(w.h)(CLIENT, w.order);
      expect(b.business.length).toBeGreaterThan(0);
      expect(b.goals.length).toBeGreaterThan(0);
      const n = await world({ brief: false });
      await expect(briefOfBook(n.h)(CLIENT, n.order))
        .rejects.toThrow(/no confirmed brief/);
      await w.h.close(); await n.h.close();
    }, 60_000);
});

describe("the order's form sets the size of the package", () => {
  it("package 1 is 12 pieces a month, package 2 is 24 (5dj); no form, "
    + "the smallest package of the book", async () => {
    const w = await world({ pay: true });
    const p = socialBookPorts(w.h);
    // a social order is a month in full whatever days came with it
    // (4uo): 2026-12-20 to 2027-01-19, 31 days; twice a week is 8 (4ci)
    expect((await p.facts(CLIENT, w.order)).count).toBe(8);
    const rec = pgRecords(w.h.db, w.h.time.iso);
    const put = (pkg: number) => rec.put("social-form",
      `${CLIENT}/${w.order}`, { platforms: [{ platform: "instagram",
        handle: "demo" }], goal: "orders", package: pkg, answers: {
        music: "calm", voiceover: { voice: "female", language: "ar",
          dialect: "Lebanese" } } });
    await put(1);
    expect((await p.facts(CLIENT, w.order)).count).toBe(12);
    await put(2);
    expect((await p.facts(CLIENT, w.order)).count).toBe(24);
    await w.h.close();
  }, 60_000);
});

describe("SOC-11 and SOC-12: the client's acts reach the machine", () => {
  it("approve and comment come from the app's act source; one free "
    + "round runs on real comments, a second is refused (5ba)", async () => {
    const w = await world({ pay: true });
    const k = seams(), tick = clock(w.h, k.s);
    await tick(iso(0));
    await act(w, { piece: "p1", kind: "approve" }, iso(1));
    await act(w, { piece: "p2", kind: "comment",
      text: "Please make the headline shorter" }, iso(1));
    await tick(iso(2));
    expect(k.calls.revise).toEqual(["Please make the headline shorter"]);
    await act(w, { piece: "p2", kind: "comment",
      text: "And again please" }, iso(3));
    await tick(iso(4));
    expect(k.calls.revise).toHaveLength(1);
    const rec = await pgRecords(w.h.db, w.h.time.iso)
      .list<{ pieces: { id: string; status: string; approvedBy?: string }[]
      }>("social-order");
    const ps = rec[0]!.value.pieces;
    expect(ps.find((x) => x.id === "p1")).toMatchObject({
      status: "approved", approvedBy: "client" });
    await w.h.close();
  }, 60_000);
  it("silence approves at 48 hours, not before, for a client that is "
    + "not regulated", async () => {
    const w = await world({ pay: true });
    const made = await w.h.ports.store.create(CLIENT, "profile",
      profile(CLIENT) as never);
    expect(made.ok ? "" : made.message).toBe("");
    const k = seams(), tick = clock(w.h, k.s);
    await tick(iso(0));
    await tick(iso(47));
    expect(k.calls.deliver).toBe(0);
    await tick(iso(49)); await tick(iso(50));
    expect(k.calls.deliver).toBe(1);
    await w.h.close();
  }, 60_000);
  it("planted: a client whose sector cannot be read is counted "
    + "regulated, and silence approves nothing", async () => {
    const w = await world({ pay: true });
    const k = seams(), tick = clock(w.h, k.s);
    await tick(iso(0));
    await tick(iso(47));
    expect(k.calls.deliver).toBe(0);
    await tick(iso(60));
    // the profile cannot be read: counted regulated, a person releases
    expect(k.calls.deliver).toBe(0);
    await w.h.close();
  }, 60_000);
});

it("what the signed brief forbids travels with the writer's brief", () => {
  const got = briefOfBody({ brandAndAssets: { forbiddenClaims: ["Any price"] },
    constraintsAndPermits: { claimsRestrictions: ["No results"] } }, "c");
  expect(got.mustNotSay).toEqual(["Any price"]);
  // a rule on claims is obeyed, not a phrase to avoid
  expect(got.claimRules).toEqual(["No results"]);
  expect(briefOfBody({}, "c")).not.toHaveProperty("mustNotSay");
});

it("a client's lines reach the social seats whole, whatever their words",
  () => {
    for (const [name, line] of [
      ["Noor DENTAL", "Never name the managing director on any page"],
      ["rimal & Co", "No footer, privacy or domain wording on the site"],
    ] as const) {
      const got = briefOfBody({ snapshot: { tradeName: name },
        brandAndAssets: { forbiddenClaims: [line] },
        constraintsAndPermits: { claimsRestrictions: [line] } }, "c");
      expect(got.business).toBe(name);
      expect(got.mustNotSay).toEqual([line]);
      expect(got.claimRules).toEqual([line]);
      expect(JSON.stringify(got)).not.toMatch(/mubin/i);
    }
  });

it("audience, pain, offer and proof travel with their source; website "
  + "lines of the brief arrive as filed; unknown fields do not", () => {
  const got = briefOfBody({
    snapshot: { serviceLines: ["Catering (live)"] },
    customers: { idealCustomerWho: "Office managers (Amendment 3)",
      idealCustomerTrigger: "Not known: not stated.",
      idealCustomerObjection: "Not stated. Stated reasons to choose: "
        + "cooked the same morning" },
    brandAndAssets: { reputation: "Not known: none",
      forbiddenClaims: ["Naming a rival on the site", "Any price"] },
    constraintsAndPermits: { claimsRestrictions: ["No results",
      "Footer lines exactly as given", "Domain: the client owns it"] },
  }, "c");
  expect(got.facts?.audience).toEqual([{ say: "Office managers",
    source: "client brief: customers.idealCustomerWho" }]);
  expect(got.facts?.pain?.map((f) => f.say))
    .toEqual(["cooked the same morning"]);
  expect(got.facts?.offers?.[0]?.say).toBe("Catering (live)");
  expect(got.facts).not.toHaveProperty("proof");
  expect(got.claimRules).toEqual(["No results",
    "Footer lines exactly as given", "Domain: the client owns it"]);
  expect(got.mustNotSay).toEqual(["Naming a rival on the site",
    "Any price"]);
});

it("the brief's positioning travels to the writers, buyer as a line", () => {
  const positioning = { buyer: { who: "Drivers", decides: "The owner",
    wants: "No surprises", source: "client: drivers" }, today: [], cost: [],
  difference: [], proof: [], notYet: [] };
  const got = briefOfBody({ positioning }, "c");
  expect(got.positioning?.buyer.say).toBe("Drivers; decides: The owner");
  expect(briefOfBody({}, "c")).not.toHaveProperty("positioning");
});
