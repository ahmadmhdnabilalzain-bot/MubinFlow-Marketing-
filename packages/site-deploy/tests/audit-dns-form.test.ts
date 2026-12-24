import { describe, expect, it } from "vitest";
import {
  applyPlan, planChanges, planPartHash, snapshot, type DnsProvider,
  type DnsRecord,
} from "../src/dns";
import { answerArgs, type FormAnswer } from "../src/form";
import { mailDoor } from "../src/adapters/cloudflare-mail";
import { HostError } from "../src/adapter";

// our own site, with the owner's yes: the one DNS we write
const OWN = { order: "mubinflow-ae-site", ownerYes: "t" };

function zone(failCreate: string) {
  let records: DnsRecord[] = [
    { id: "1", type: "A", name: "d.example", content: "1.1.1.1", ttl: 300 },
    { id: "2", type: "MX", name: "d.example", content: "mail", ttl: 300,
      priority: 10 }];
  let n = 3;
  const p: DnsProvider = { name: "t",
    list: async () => records.map((r) => ({ ...r })),
    create: async (_z, r) => {
      if (r.content === failCreate) throw new HostError("host-error", "500");
      const made = { ...r, id: String(n++) };
      records.push(made);
      return made;
    },
    update: async (_z, id, r) => {
      records = records.map((x) => x.id === id ? { ...r, id } : x);
    },
    remove: async (_z, id) => {
      records = records.filter((x) => x.id !== id);
    } };
  return { p, now: () => records.map(({ id: _i, ...r }) => r) };
}

describe("a DNS change that stops part way", () => {
  it("leaves the zone as it was, time to live included", async () => {
    const z = zone("9.9.9.9");
    const was = z.now();
    const snap = await snapshot(z.p, "d.example", "t");
    const made = planChanges(snap, [
      { op: "update", id: "1", record: { type: "A", name: "d.example",
        content: "1.1.1.1", ttl: 60 } },
      { op: "create", record: { type: "A", name: "w.d.example",
        content: "9.9.9.9", ttl: 300 } }]);
    if (!made.ok) throw new Error("plan");
    const r = await applyPlan(z.p, { own: OWN, plan: made.plan, snap, at: "t",
      webRelease: { classId: "change-dns-and-mail-records", at: "t",
        by: "client-owner", planHash: planPartHash(made.plan, "web") } });
    expect(r).toMatchObject({ ok: false, code: "change-failed" });
    expect(z.now()).toEqual(expect.arrayContaining(was));
    expect(z.now()).toHaveLength(was.length);
  });
});

const answer = (hostType: FormAnswer["hostType"],
  facts: Record<string, string>): FormAnswer =>
  ({ hostType, facts, submittedBy: "client-owner", ownerTick: true });
const HEX = "0123456789abcdef0123456789abcdef";

describe("the host access form", () => {
  it("takes the ids Cloudflare and Netlify print", () => {
    expect(answerArgs(answer("cloudflare", { accountId: HEX, zoneId: HEX,
      projectName: "site" })).ok).toBe(true);
    expect(answerArgs(answer("netlify",
      { siteId: "3970e0fe-8564-4903-9a55-c5f8de49fb8b" })).ok).toBe(true);
  });
  it("still refuses a key typed as a fact", () => {
    expect(answerArgs(answer("vercel", { teamId: "team_demo",
      projectName: "a".repeat(40) }))).toMatchObject(
      { code: "secret-in-fact" });
  });
  it("takes public addresses only, a website over https", () => {
    const wp = (siteUrl: string) => answerArgs(answer("wordpress",
      { siteUrl, wpUser: "editor" })).ok;
    expect(wp("https://demobakery.example")).toBe(true);
    for (const bad of ["http://demobakery.example", "https://127.0.0.1",
      "https://localhost", "https://169.254.169.254", "demobakery"]) {
      expect(wp(bad), bad).toBe(false);
    }
    const cp = (host: string) => answerArgs(answer("cpanel", { host,
      cpanelUser: "u", docroot: "/home/u" })).ok;
    expect(cp("cp.demo.example")).toBe(true);
    expect(cp("94.200.10.4")).toBe(true);
    for (const bad of ["10.0.0.8", "a.example/x?", "db.internal"]) {
      expect(cp(bad), bad).toBe(false);
    }
  });
});

describe("the note mailed to the company mailbox", () => {
  it("carries no unfilled stop-line placeholder", async () => {
    const sent: string[] = [];
    const door = mailDoor({ MAIL_SENDING: "on", MAIL_FROM: "a@d.example",
      SITE_FORM_INBOX: "b@d.example",
      EMAIL: { send: async (m) => { sent.push(m.text); return {}; } } })!;
    await door.deliver({}, "c", { idempotencyKey: "k", to: "b@d.example",
      subject: "s", text: "Hello\n\nStop these notices: {unsubscribe}" });
    expect(sent).toEqual(["Hello"]);
  });
});
