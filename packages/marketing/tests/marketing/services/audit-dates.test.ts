// Today is the Gulf day: a meeting closed after midnight in Dubai and a
// spend watch run then both speak of the new day.
import { describe, expect, it, vi } from "vitest";

const seen: string[] = [];
vi.mock("@payroll/engine/marketing", async (real) => ({
  ...await real<object>(),
  spendWatchStored: async (_c: string, _p: unknown, _r: unknown,
    today: string) => { seen.push(today); return { ok: true, alarms: [] }; },
}));

const { marketingToolMeetingClose } = await import(
  "../../../src/marketing/services/toolhost-meeting-close");
const { marketingToolSpendWatch } = await import(
  "../../../src/marketing/services/toolhost-report-spend");
const { CLIENT, actAs, ask, callIdeas, confirmDecisions, meetingRig }
  = await import(
  "./mt1-kit");

const NIGHT = "2026-12-06T21:00:00.000Z"; // 01:00 on 7 December in Dubai
const WHO = ["copywriter", "graphic-designer", "social-media-manager"];

async function spoken() {
  const r = await meetingRig();
  const { id, a } = await callIdeas(r, { rounds: 1 });
  expect(a.ok, a.message).toBe(true);
  for (const agent of WHO) {
    const h = await actAs(r, agent, "meeting-r1");
    const said = ask(await h.call("meeting_contribute", { client: CLIENT,
      meeting: id, text: "words", ideas: [] }));
    expect(said.ok, said.message).toBe(true);
  }
  r.host.test.clock.set(NIGHT);
  const env = { ports: r.ports,
    run: { client: CLIENT, agent: "creative-director" } };
  return { r, id, env: env as never };
}

const close = (id: string, due: string) => ({ client: CLIENT, meeting: id,
  decisions: ["Go"], actions: [{ owner: "copywriter",
    what: "Write three headlines", due }] });

describe("the Gulf day", () => {
  it("refuses an action due yesterday in Dubai", async () => {
    const { id, env } = await spoken();
    const a = ask(await marketingToolMeetingClose(env,
      close(id, "2026-12-06") as never));
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/before today/);
  });
  it("dates the notes on the Gulf day", async () => {
    const { r, id, env } = await spoken();
    const a = ask(await marketingToolMeetingClose(env,
      close(id, "2026-12-07") as never));
    expect(a.ok, a.message).toBe(true);
    await confirmDecisions(r, id);
    const l = await r.ports.store.list(CLIENT, "document",
      (d) => d.envelope.artifact === "meeting-notes");
    expect(l.ok && l.records[0]?.record.envelope.date).toBe("2026-12-07");
  });
  it("watches spend on the Gulf day", async () => {
    const env = { run: { client: CLIENT, agent: "ppc-specialist" },
      ports: { clock: { now: async () => ({ ok: true, instant: NIGHT }) } },
      opts: { spend: {} } };
    const a = ask(await marketingToolSpendWatch(env as never,
      { client: CLIENT, plans: [], rows: [] } as never));
    expect(a.ok, a.message).toBe(true);
    expect(seen).toEqual(["2026-12-07"]);
  });
});
