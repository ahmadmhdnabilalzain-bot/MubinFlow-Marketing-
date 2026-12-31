// The owner's rule 4zq, walked on the local host with stand-ins: a new
// client signs up, orders a website, adds a product by chat, picks a
// concept, then orders social posts, and the second order already holds
// the product, the brand and the pick. PROFILE_KEPT_OUT files the run.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { marketingProfileKeep }
  from "../../marketing/src/marketing/services/intake-chat-profile";
import { describe, expect, it } from "vitest";
import { filingApprovals, readDossier, remember }
  from "../../../tools/lib/client-dossier.mjs";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { takeLockedPick } from "../../../tools/lib/pick-lock.mjs";
import { world } from "../../signup/tests/kit";
import {
  orderProfile, profiled, profileHold, profileRecords,
} from "../src/client-profile";
import type { ProdHost } from "../src/build";

const nothing = async () =>
  ({ ok: false as const, code: "not-found" });
const host = { time: { iso: () => "2026-12-24T10:00:00.000Z" },
  db: { query: async () => { throw new Error("the wrong store"); } },
  ports: { store: { get: nothing,
    // a paid order's client has a chat on file (5dp)
    list: async (client: string, kind: string) => ({ ok: true as const,
      records: kind !== "intake-chat" ? [] : [{ record: { client,
        service: "website", floor: {}, turns: [
        { from: "client", text: "a website for my lockers",
          at: "2026-12-24T09:00:00.000Z" }] } }] }) } },
} as unknown as ProdHost;
const tmp = () => mkdtempSync(path.join(tmpdir(), "kept-"));
const PICKS = ["c1", "c2", "c3", "c4", "c5"];

async function signUp() {
  const w = world();
  const s = await w.flow.start("new@example.test");
  if (!s.ok) throw new Error(s.message);
  await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
  const made = await w.flow.complete({ mobile: "0500000003",
    email: "new@example.test", proof: s.proof, business: "Demo Lockers",
    terms: w.texts.terms.version, privacy: w.texts.privacy.version });
  if (!made.ok) throw new Error(made.message);
  return { w, client: made.client, number: made.number };
}

describe("one account, one profile (4zq)", () => {
  it("the second order knows the product, brand and pick", async () => {
    const env = { MARKETING_SERVICE_FOLDER: tmp() };
    const out: string[] = [];
    const say = (x: string) => out.push(x);
    const { w, client, number } = await signUp();
    const account = await w.book.account(client);
    expect(account?.business).toBe("Demo Lockers");
    say(`1 sign-up: account ${client} (${number}) made by flow.complete`);
    const records = profileRecords(host, env);
    const file = path.join(tmp(), "order.json");
    writeFileSync(file, JSON.stringify({ client, job: "client",
      jobNumber: "J-1", pictures: 5, shortlist: PICKS, records: [],
      signed: [], brand: { kind: "existing",
        colours: [{ hex: "112233" }] } }));
    await orderProfile(host, client, file, env);
    say("2 website order J-1 opened; its brand filed");
    const port = { read: (c: string) => readDossier(records, c),
      keep: async (c: string, f: never[]) => {
        await remember(records, c, f);
      } };
    await marketingProfileKeep(port, { client, service: "website",
      order: "J-1", product: "Demo Lockers - Parcel", uploads: [],
      turns: [{ from: "client", at: "2026-12-24T10:00:00.000Z",
        text: "We also sell Parcel lockers for offices" }],
      floor: { offer: { value: "Parcel lockers for offices" } } } as never);
    say("3 chat: the client added the product Demo Lockers - Parcel");
    const at = "2026-12-24T10:05:00.000Z";
    const took = takeLockedPick(file, { client, jobNumber: "J-1", firstAt: at,
      changes: 0, pick: "c2",
      order: ["c2", "c1", "c3", "c4", "c5"], comments: "the calm one",
      by: { name: "Noor", role: "client-owner" }, at, lockedAt: at },
    "2026-12-24T10:06:00.000Z");
    expect(took).toMatchObject({ status: "taken" });
    // the app's next look at the order files what was taken onto it
    await orderProfile(host, client, file, env);
    expect(profileHold(file)).toBeNull();
    say("4 concept pick c2 taken onto the order and filed");
    const social = await profiled(records, host.ports.store, client,
      { languages: ["en"] }) as Record<string, unknown>;
    const said = JSON.stringify(social);
    for (const x of ["Parcel lockers for offices", "112233",
      "Website concept c2; they said: the calm one"]) {
      expect(said).toContain(x);
    }
    const d = await readDossier(records, client);
    expect(d.products).toContain("Demo Lockers - Parcel");
    say("5 social order J-2: the writer's brief already holds");
    say(JSON.stringify({ clientFacts: social["clientFacts"],
      approvedBefore: social["approvedBefore"] }, null, 1));
    say(`profile: products ${d.products.join(", ")}; facts `
      + `${d.facts.length}; approved ${d.approved.length}`);
    for (const f of d.facts) {
      say(`  ${f.area} | ${f.say} | ${f.source.kind}: ${f.source.ref} | `
        + `${f.source.seat ?? "no seat"} | ${f.at.slice(0, 10)}`);
    }
    const to = process.env["PROFILE_KEPT_OUT"];
    if (to) writeFileSync(to, `${out.join("\n")}\n`);
    expect(JSON.parse(readFileSync(file, "utf8")).picks).toHaveLength(1);
  });
});

describe("an approval in another service (4zq)", () => {
  const approved = { pieces: [{ id: "p1", kind: "post",
    status: "approved", approvedBy: "client",
    approvedAt: "2026-12-24T09:00:00.000Z", caption: "Open late" }] };

  it("is on the profile as soon as the service writes it", async () => {
    const env = { MARKETING_SERVICE_FOLDER: tmp() };
    const app = filingApprovals(memoryRecords(),
      profileRecords(host, env));
    await app.put("social-order", "c1/o1", approved);
    const d = JSON.parse(readFileSync(path.join(
      env.MARKETING_SERVICE_FOLDER, "service", "client-dossier",
      "c1.json"), "utf8")) as { value: { approved: { say: string }[] } };
    expect(d.value.approved.map((x) => x.say)).toEqual(["Open late"]);
  });

  it("stops the step when the profile cannot be written", async () => {
    const down = async () => {
      throw new Error("the profile store is down");
    };
    const broken = { ...memoryRecords(), put: down, change: down };
    const app = filingApprovals(memoryRecords(), broken);
    await expect(app.put("social-order", "c1/o1", approved))
      .rejects.toThrow("the profile store is down");
  });
});
