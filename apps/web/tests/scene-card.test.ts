// The job page's scene card and its words (LEDGER 4rl, 4me). Each test
// fails when the page cannot reach the chat: the card is closed with no
// scene or no seat, open with both, shows the turns and the pending
// request, and every word comes from the client Arabic store.
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SceneAgent } from "@payroll/marketing/marketing";
import { marketingClientLine } from "@payroll/contract";
import { jobAct } from "../src/server/data/mine-job";
import { sceneCard } from "../src/server/data/mine-scene";
import { sceneStandIn } from "../src/server/scene-standin";
import { sceneWords } from "../src/lib/scene-words";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { CLIENT, jobWorld, markPaid } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const slot = globalThis as unknown as { __mubinScene?: SceneAgent };
beforeAll(async () => {
  w = await jobWorld();
  await markPaid(w.kit, w.orderId);
  const folder = mkdtempSync(join(tmpdir(), "scene-card-"));
  mkdirSync(join(folder, CLIENT, w.job), { recursive: true });
  writeFileSync(join(folder, CLIENT, w.job, "tune.json"), JSON.stringify(
    { preset: "beams", tokens: ["#0b6e4f", "#f2e8dc", "#c9803a"] }));
  process.env["MARKETING_TUNE_FOLDER"] = folder;
}, 120_000);
// the delivered build the chat moves a scene of
const deliver = async () => {
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const put = await createCited(w.kit.ports.store, CLIENT, {
    client: CLIENT, jobNumber: w.job, envelope: { ...base, client: CLIENT,
      version: 40, status: "signed-off", signOff: {
        by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  if (!put.ok) throw new Error(put.message);
};
afterAll(async () => {
  delete process.env["MARKETING_TUNE_FOLDER"];
  delete slot.__mubinScene;
  await w?.kit.close();
});

describe("the scene card", () => {
  it("is closed with no seat to answer", async () => {
    delete slot.__mubinScene;
    delete process.env["MARKETING_CHAT"];
    const r = await sceneCard(w.owner, CLIENT, w.job);
    expect(r.ok && r.value.open).toBe(false);
  });
  it("is closed until a build is delivered", async () => {
    slot.__mubinScene = async () => ({ say: "x" });
    const r = await sceneCard(w.owner, CLIENT, w.job);
    expect(r.ok && r.value.open).toBe(false);
    await deliver();
  });
  it("is closed when the order has no scene", async () => {
    slot.__mubinScene = async () => ({ say: "x" });
    const r = await sceneCard(w.owner, CLIENT, "no-such-job");
    expect(r.ok && r.value.open).toBe(false);
  });
  it("opens with a seat and keeps the turns and the pending request",
    async () => {
      slot.__mubinScene = async () => ({ kind: "scene",
        changes: { scrollRate: 0.4 }, say: "Speed 0.4, shall I go ahead?" });
      const f = new FormData();
      f.set("words", "slow it down");
      const done = await jobAct(w.owner, CLIENT, w.job, "sceneSay", f);
      expect(done).toMatchObject({ ok: true });
      const r = await sceneCard(w.owner, CLIENT, w.job);
      expect(r.ok && r.value).toMatchObject({ open: true, canSay: true, left: 2,
        turns: [{ from: "client", text: "slow it down" },
          { from: "agent" }] });
      expect(r.ok && r.value.pending).toContain("scrollRate");
    });
  it("a member reads but cannot say", async () => {
    const r = await sceneCard(w.member, CLIENT, w.job);
    expect(r.ok && r.value).toMatchObject({ open: true, canSay: false });
  });
});

describe("the scene words", () => {
  it("come from the client store, never typed into the page", () => {
    const en = sceneWords("en");
    expect(en.title).toBe(marketingClientLine("scene-chat-ui.title").en);
    const ar = sceneWords("ar");
    expect(ar.send).toBe(marketingClientLine("scene-chat-ui.send").ar);
    expect(Object.values(ar).every((x) => x.length > 0)).toBe(true);
  });
});

describe("the recorded stand-in", () => {
  it("is off without the development sign-in", () => {
    expect(sceneStandIn({ MARKETING_SCENE_STANDIN: "/x" })).toBeNull();
    expect(sceneStandIn({})).toBeNull();
  });
});
