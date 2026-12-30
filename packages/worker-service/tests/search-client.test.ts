// The client's steps of the search order (LEDGER 4ry, 4rx, 4sy): the
// preview mail, the reminder at 24 hours, approval by silence after
// 48, never for a regulated client, one free revision, and the zip
// with the set-up guide. Each rule fails when it is broken.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { queuedMessages } from "../src/client-messages";
import { memoryRecords } from "../src/records";
import { noteNudge, reminded } from "../src/silence-nudge";
import {
  clientApprove, clientComment, deliveryZip, searchPreviewLink,
  watchSilence,
} from "../src/search-client";
import {
  clientStep, newOrder, tick, type SearchOrder, type SearchPorts,
} from "../src/search-order";
import type { Approval, ChangeSet, FindingIn } from "../src/search-set";
import { changeSetOf } from "../src/search-set";

const approvals = JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8"));
const matter = approvals.matters.performance;
const rules = { seat: matter.seat as string };
const ev = [{ url: "https://client.example/" }];
const F: Record<string, FindingIn[]> = {
  "audit-onpage": [{ id: "title-missing", level: "high",
    owner: "seo-specialist", count: 2, evidence: ev }],
  "audit-geo": [{ id: "ai-no-jsonld", level: "medium",
    owner: "seo-specialist", count: 1, evidence: [] }] };
type Said = { key: string; kind: string; en: string; link?: string };
function rig() {
  const said: Said[] = [];
  const zips: { name: string; bytes: Uint8Array }[] = [];
  const revised: string[][] = [];
  const late: string[] = [];
  const p: SearchPorts = {
    seen: async (_o: unknown, work: string) =>
      ({ brief: "b", client: "c", work }),
    audit: async (s) => F[s] ?? [],
    approve: async (_s, seat): Promise<Approval> => ({ seat,
      verdict: "approved", at: "", notes: [] }),
    store: async () => undefined,
    storeZip: async (_o, name, bytes) => { zips.push({ name, bytes });
      return "zips/c1/stand-in.zip"; },
    revise: async (set: ChangeSet, notes) => { revised.push(notes);
      return changeSetOf(set.site, set.at, [...F["audit-onpage"]!,
        ...F["audit-geo"]!], undefined, ["en", "ar"]); },
    tell: async (_o, key, kind, line, _at, link) => {
      if (!said.some((m) => m.key === key)) said.push({ key, kind,
        en: line.en, ...(link ? { link } : {}) });
    },
    // the sender stands in: what was queued has gone
    heard: async (_o, key, shownAt) => said.some((m) => m.key === key)
      ? { window: 48, since: shownAt } : null };
  // the real reminder rule; the sender stands in at the tick's own time
  const records = memoryRecords();
  const env = { records, host: { ports: {
    store: marketingMemoryStore() } } } as never;
  const goes = (client: string, key: string, at: string) =>
    records.put("client-message-sent", `${client}/${key}`, { at });
  p.nudge = {
    reminded: async (o, base, end, now) => {
      const ok = await reminded(env, o.client,
        { base, scope: `search/${o.id}`, end, now });
      for (const m of await queuedMessages(records, o.client)) {
        late.push(m.key);
        await goes(o.client, m.key, m.at);
      }
      return ok;
    },
    sent: async (o, base, n) => {
      await goes(o.client, n.key, n.at);
      await noteNudge(records, o.client, base, n);
    } };
  return { said, zips, revised, p, late };
}
const paid = (): SearchOrder => {
  const o = newOrder("S-1", "c1", "https://client.example/", false, undefined,
    ["en", "ar"]);
  clientStep(o, "brief"); clientStep(o, "readback", "yes");
  clientStep(o, "payment", "evt");
  return o;
};
const T0 = "2026-12-20T08:00:00Z";
const after = (h: number) => new Date(Date.parse(T0) + h * 3_600_000)
  .toISOString();

describe("SEO-10: the preview the client can read", () => {
  it("is mailed at once, with a link, in both languages", async () => {
    const r = rig(); const o = paid();
    const t = await tick(o, r.p, T0, rules);
    expect(t.waitingFor).toBe("client-approval");
    expect(o.done).toContain("preview");
    expect(r.said).toHaveLength(1);
    expect(r.said[0]).toMatchObject({ kind: "preview",
      link: searchPreviewLink(o) });
    expect(r.said[0]!.en).toMatch(/48 hours/);
    await tick(o, r.p, T0, rules);
    expect(r.said).toHaveLength(1);
  });
  it("is not shown before the senior seat approved it", async () => {
    const r = rig(); const o = paid();
    r.p.approve = async (_s, seat) => ({ seat, verdict: "returned",
      at: "", notes: ["x"] });
    await tick(o, r.p, T0, rules);
    expect(r.said.filter((m) => m.kind === "preview")).toEqual([]);
  });
});

describe("SEO-11: reminder and approval by silence", () => {
  it("one reminder at 24 hours, approval only after 48", async () => {
    const r = rig(); const o = paid();
    await tick(o, r.p, T0, rules);
    await watchSilence(o, r.p, after(23), false);
    expect(r.said.map((m) => m.kind)).toEqual(["preview"]);
    await watchSilence(o, r.p, after(25), false);
    await watchSilence(o, r.p, after(26), false);
    expect(r.said.map((m) => m.kind)).toEqual(["preview", "reminder"]);
    await watchSilence(o, r.p, after(48), false);
    expect(o.done).not.toContain("client-approval");
    await watchSilence(o, r.p, after(49), false);
    expect(o.approvedBy).toBe("silence");
    expect(o.done).toContain("client-approval");
    expect(r.said.at(-1)!.kind).toBe("stage");
  });
  it("silence never approves a regulated client's set", async () => {
    const r = rig(); const o = paid();
    await tick(o, r.p, T0, rules);
    await watchSilence(o, r.p, after(500), true);
    expect(o.approvedBy).toBeUndefined();
    const t = await tick(o, r.p, after(500), { ...rules,
      regulated: true });
    expect(t.waitingFor).toBe("client-approval");
  });
  it("the tick itself takes the silence and goes on to hand over",
    async () => {
      const r = rig(); const o = paid();
      await tick(o, r.p, T0, rules);
      await tick(o, r.p, after(25), rules);
      const t = await tick(o, r.p, after(49), rules);
      expect(t.waitingFor).toBeNull();
      expect(o.done).toContain("handover");
      expect(o.approvedBy).toBe("silence");
    });
  it("runner down past the window: reminds first, then 24 hours",
    async () => {
      const r = rig(); const o = paid();
      await tick(o, r.p, T0, rules);
      await watchSilence(o, r.p, after(100), false);
      expect(o.approvedBy).toBeUndefined();
      expect(r.late).toEqual([`search/S-1/reminder-late/${after(124)}`]);
      await watchSilence(o, r.p, after(123), false);
      expect(o.approvedBy).toBeUndefined();
      await watchSilence(o, r.p, after(124), false);
      expect(o.approvedBy).toBe("silence");
    });
});

describe("SEO-12: two revision rounds", () => {
  it("goes back to the set, is judged and shown again, twice",
    async () => {
    const r = rig(); const o = paid();
    await tick(o, r.p, T0, rules);
    const a = await clientComment(o, r.p, "change the title wording", T0);
    expect(a.ok).toBe(true);
    expect(r.said.at(-1)!.key).toMatch(/revising/);
    const t = await tick(o, r.p, after(1), rules);
    expect(r.revised).toEqual([["change the title wording"]]);
    expect(t.waitingFor).toBe("client-approval");
    expect(o.stage).toBe("final");
    expect(r.said.filter((m) => m.kind === "preview")).toHaveLength(2);
    const b = await clientComment(o, r.p, "and another change", after(2));
    expect(b.ok).toBe(true);
    await tick(o, r.p, after(3), rules);
    expect(r.revised).toHaveLength(2);
    expect(r.said.filter((m) => m.kind === "preview")).toHaveLength(3);
    const c = await clientComment(o, r.p, "a third change", after(4));
    expect(c.ok).toBe(false);
    expect(r.said.at(-1)!.key).toMatch(/revision-used/);
    expect(o.done).toContain("preview");
  });
  it("a comment when nothing waits is refused", async () => {
    const r = rig(); const o = paid();
    expect((await clientComment(o, r.p, "x", T0)).ok).toBe(false);
    expect(clientApprove(o).ok).toBe(false);
  });
});

describe("SEO-13: the delivery zip with the set-up guide", () => {
  it("is made only after approval, with the guides in it", async () => {
    const r = rig(); const o = paid();
    await tick(o, r.p, T0, rules);
    expect(o.done).not.toContain("handover");
    expect(r.zips).toEqual([]);
    clientApprove(o);
    await tick(o, r.p, T0, rules);
    expect(r.zips).toHaveLength(1);
    const zip = r.zips[0]!;
    expect(Buffer.from(zip.bytes).subarray(0, 2).toString()).toBe("PK");
    expect(o.zip?.paths).toEqual(expect.arrayContaining([
      "change-set.en.md", "change-set.ar.md", "guide.en.md",
      "guide.ar.md", "README.md"]));
    expect(o.zip!.paths.some((x) => x.startsWith("guide/"))).toBe(true);
    expect(r.said.at(-1)).toMatchObject({ kind: "stage" });
    expect(r.said.at(-1)!.key).toMatch(/delivery/);
  });
  it("refuses a hand-over nobody approved", async () => {
    const r = rig(); const o = paid();
    await tick(o, r.p, T0, rules);
    o.done.push("client-approval");
    await tick(o, r.p, T0, rules);
    expect(o.done).not.toContain("handover");
    expect(o.log.join()).toMatch(/before the client approves/);
  });
  it("the zip builder keeps a guide folder out of the pack's own names",
    async () => {
      const z = await deliveryZip({ "README.md": "x" }, ["en", "ar"]);
      expect(z.paths).toContain("README.md");
      expect(z.paths.filter((p) => p.startsWith("guide/")).length)
        .toBeGreaterThan(0);
    });
});
