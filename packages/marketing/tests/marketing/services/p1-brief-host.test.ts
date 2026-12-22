import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { CLIENT, m2aRig, runFor, said, submission } from "./m2a-kit";

type Rig = Awaited<ReturnType<typeof m2aRig>>;
const ask = (a: unknown) => a as { ok: boolean; message: string };
const ASK = { notKnown: "The owner sends it", askedOf: "the owner" };
const Q = (field: string) => ({ field, group: "money", ask: "Please say.",
  why: "It sets the plan." });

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
const open = (b: any, field: string) => {
  const [sec, key] = field.split(".") as [string, string];
  b[sec][key] = ASK;
  b.questionsForClient = { questions: [
    ...(b.questionsForClient.questions ?? []), Q(field)] };
};

async function submit(r: Rig, s: unknown) {
  const { host } = await runFor(r, "client-onboarding", "start",
    "client-brief", 2);
  return ask(await host.call("artifact_submit", s));
}

describe("the brief's own faults, checked at submit", () => {
  it("lets an honest not known through, with its question", async () => {
    const r = await m2aRig();
    const a = await submit(r, brief((b) => {
      b.questionsForClient = { questions: [] };
      open(b, "snapshot.zone");
    }));
    expect(said(a)).not.toMatch(/snapshot\.zone/);
  });
  it("refuses a missing question", async () => {
    const r = await m2aRig();
    const a = await submit(r, brief((b) => {
      b.snapshot.zone = ASK;
    }));
    expect(said(a)).toMatch(/snapshot\.zone/);
  });
  it("refuses a question about what the brief holds", async () => {
    const r = await m2aRig();
    const a = await submit(r, brief((b) => {
      b.questionsForClient = { questions: [Q("snapshot.address")] };
    }));
    expect(said(a)).toMatch(/snapshot\.address/);
  });
  it("refuses a question the intake already answers", async () => {
    const r = await m2aRig();
    await intake(r, "We are on the mainland.");
    const a = await submit(r, brief((b) => {
      b.questionsForClient = { questions: [] };
      open(b, "snapshot.zone");
    }));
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
