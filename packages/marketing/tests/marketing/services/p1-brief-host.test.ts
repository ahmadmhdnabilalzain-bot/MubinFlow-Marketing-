import { describe, expect, it } from "vitest";
import { marketingAsks, marketingFixture } from "@payroll/marketing/marketing";
import { CLIENT, m2aRig, runFor, said, submission } from "./m2a-kit";

type Rig = Awaited<ReturnType<typeof m2aRig>>;
const ask = (a: unknown) => a as { ok: boolean; message: string };
const OUT = { notKnown: "The client gave none" };

async function intake(r: Rig, notes: string) {
  const w = await r.ports.store.create(CLIENT, "intake", {
    ...marketingFixture("client-intake"), client: CLIENT,
    notesData: notes } as never);
  if (!w.ok) throw new Error(w.message);
}

/** The pack's brief with its zone and media budget as given. */
function brief(edit: (b: any) => void) {
  const s = submission("client-brief", 2, "draft");
  const b = s.document.body as any;
  edit(b);
  return s;
}
async function submit(r: Rig, s: unknown) {
  const { host } = await runFor(r, "client-onboarding", "start",
    "client-brief", 2);
  return ask(await host.call("artifact_submit", s));
}

describe("the brief's own faults, checked at submit", () => {
  it.each([
    ["an asker", (b: any) => { b.snapshot.zone = { ...OUT,
      askedOf: "the owner" }; }],
    ["a questions section", (b: any) => { b.questionsForClient =
      { questions: [] }; }],
  ])("takes no open question: %s", async (_n, edit) => {
    const r = await m2aRig();
    const a = await submit(r, brief(edit));
    expect(a.ok).toBe(false);
    expect(said(a)).toMatch(/askedOf|questionsForClient|zone/);
  });
  it("takes a line left out, and tells the team once", async () => {
    const r = await m2aRig();
    const a = await submit(r, brief((b) => { b.snapshot.zone = OUT; }));
    expect(a.ok, said(a)).toBe(true);
    const asks = await marketingAsks(r.ports.store, CLIENT);
    expect(asks.map((x) => x.words)).toEqual([expect.stringContaining(
      "fault of our checklist: client-brief. Left out of the brief")]);
    expect(asks[0]!.words).toContain("snapshot.zone");
  });
  it("refuses to leave out what the intake already answers", async () => {
    const r = await m2aRig();
    await intake(r, "We are on the mainland.");
    const a = await submit(r, brief((b) => { b.snapshot.zone = OUT; }));
    expect(said(a)).toMatch(/already answer/);
  });
  it("refuses a value stated with no source", async () => {
    const r = await m2aRig();
    await intake(r, "Nothing about money.");
    const a = await submit(r, brief((b) => {
      b.budget.mediaMonthly = "91234.00";
    }));
    expect(said(a)).toMatch(/budget\.mediaMonthly/);
  });
  it("refuses an observation written as the client's word", async () => {
    const r = await m2aRig();
    await intake(r, "");
    const a = await submit(r, brief((b) => {
      b.customers.sourceOfClaims = "stated";
    }));
    expect(said(a)).toMatch(/customers\.sourceOfClaims/);
  });
  it("refuses a positioning that is only a list of features", async () => {
    const r = await m2aRig();
    const line = (say: string) => [{ say, source: "client: we said" }];
    const a = await submit(r, brief((b) => {
      b.positioning = { buyer: { who: "Owners of small cafes",
        decides: "The owner", wants: "Fewer lost orders",
        source: "client: we said" }, today: line("A notebook"),
      cost: line("Orders get lost"),
      difference: line("Menu, orders and billing") };
    }));
    expect(said(a)).toMatch(/positioning: .*only lists features/);
  });
});
