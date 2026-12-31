import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig, runFor, storeDoc } from "./m2a-kit";

type Rig = Awaited<ReturnType<typeof m2aRig>>;
const ask = (a: unknown) => a as { ok: boolean; message: string };

async function signedBriefAsking(r: Rig) {
  await storeDoc(r, "client-brief", 2, "signed-off", { signOff: {
    by: "account-manager", date: "2026-12-06" } }, CLIENT, false,
    (b: any) => {
      b.snapshot.zone = { notKnown: "The licence copy", askedOf: "owner" };
      return b;
    });
}

const call = async (r: Rig, summary: string, field = "brand.colours") => {
  const { host } = await runFor(r, "marketing-strategist", "start",
    "research-dossier");
  return ask(await host.call("escalate", { client: CLIENT,
    to: "person", reason: "missing-input", summary, field, urgent: false }));
};

describe("a missing answer is never escalated", () => {
  it("refuses a field already asked in the signed brief", async () => {
    const r = await m2aRig();
    await signedBriefAsking(r);
    const a = await call(r, "The zone is missing, I cannot go on.");
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/not known/);
    expect(a.message).toMatch(/snapshot\.zone/);
  });
  it("still lets through a missing input nobody asked for", async () => {
    const r = await m2aRig();
    await signedBriefAsking(r);
    const a = await call(r, "The brand colours file is unreadable.");
    expect(a.ok, a.message).toBe(true);
  });
  it("refuses a missing source: write from what was observed", async () => {
    const r = await m2aRig();
    const a = await call(r, "No post was read: a source is not connected.");
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/state, not a fault/);
    expect(a.message).toMatch(/among what we could see/);
  });
});
