// A take whose result was lost, on the team's screen: the step is held
// with one row, one new take per row however often it is pressed, and
// only the team may press.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { marketingUnreadForget }
  from "../../../packages/marketing/src/marketing/services/talks-read";
import {
  CLIENT, m2aRig, PERIOD,
} from "../../../packages/marketing/tests/marketing/services/m2a-kit";
import { release } from "../src/app/team/queue/actions";
import TeamQueue from "../src/app/team/queue/page";
import { buyNewTake } from "../src/server/team/lost-takes";

const state = vi.hoisted(() => ({ lang: "en", ports: null as any,
  to: "" }));
const seat = { signer: { userId: "operator-u1", role: "operator" },
  client: null };
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: state.ports }) }));
vi.mock("../src/server/owner/page", () => ({
  screenLang: async () => state.lang }));
vi.mock("../src/server/team/access", async (real) => ({
  ...await real<object>(), requireTeam: async () => seat,
  personOf: () => ({ id: "u1" }) }));
vi.mock("../src/server/team/queue", () => ({
  teamQueue: async () => [], teamMove: async () => ({ ok: true }),
  teamRetryLaunch: async () => true }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => { state.to = to; } }));
vi.mock("../src/components/client/submit", () => ({
  Submit: (p: { children: unknown }) =>
    <button>{p.children as never}</button> }));

beforeEach(marketingUnreadForget);

/** A walk whose runs are bought, and whose results can fail to file. */
async function rig() {
  const r = await m2aRig();
  const ports = r.ports as any;
  const good = ports.store;
  const cut = { on: true, runs: [] as string[] };
  const no = Promise.resolve({ ok: false, code: "transaction-failed",
    message: "down" });
  const wrap = (s: any): any => ({ ...s,
    create: (c: string, k: string, v: unknown) =>
      cut.on && k === "agent-run" ? no : s.create(c, k, v),
    replace: (c: string, k: string, v: unknown, n: number) =>
      cut.on && k === "run-start" ? no : s.replace(c, k, v, n),
    transaction: (c: string, step: any) =>
      s.transaction(c, (tx: any) => step(wrap(tx))) });
  ports.store = wrap(good);
  const run = ports.runner.run.bind(ports.runner);
  ports.runner.run = async (c: string, i: any) => {
    cut.runs.push(i.task.id);
    // paid, and files nothing: its step stays open
    return run(c, cut.on
      ? { ...i, tools: { call: async () => ({ ok: true }) } } : i);
  };
  state.ports = ports;
  const walk = () => r.make().runClient({ client: CLIENT, period: PERIOD });
  const rows = async () => (await good.list(CLIENT, "alarm"))
    .records.map((x: any) => x.record)
    .filter((a: any) => a.subject.startsWith("run ") && !a.closedAt);
  return { cut, walk, rows };
}

const screen = async (lang = "en") => {
  state.lang = lang;
  return renderToStaticMarkup(await TeamQueue({
    searchParams: Promise.resolve({}) }));
};
const takes = (page: string) =>
  page.split('data-testid="lost-take"').length - 1;

describe("a lost take on the team's screen", () => {
  it("is held until a person presses, then bought once", async () => {
    const x = await rig();
    await x.walk();
    const first = [...x.cut.runs];
    x.cut.on = false;
    for (let n = 0; n < 4; n += 1) await x.walk();
    const held = await x.rows();
    expect(held).toHaveLength(first.length);
    const page = await screen();
    expect(takes(page)).toBe(first.length);
    expect(page).toContain("The last take&#x27;s result was lost; it may "
      + "already have been paid. Pressing buys ONE new take.");
    expect(await screen("ar")).toContain("الضغط يشتري محاولة جديدة واحدة");
    for (const id of first) {
      expect(x.cut.runs.filter((t) => t === id)).toHaveLength(1);
    }
    const f = new FormData();
    f.set("client", CLIENT);
    f.set("subject", held[0].subject);
    // the clock is pinned: a person presses after the run was lost
    state.ports.clock = { ...state.ports.clock, now: async () => ({
      ok: true, instant: "2026-12-06T11:00:00.000Z" }) };
    // pressed twice at once, by the page's button and by two people:
    // one take each
    await Promise.all([release(f), release(f)]);
    const two = await Promise.all([1, 2].map(() =>
      buyNewTake(seat as never, CLIENT, held[1].subject)));
    expect([...two].sort()).toEqual(["allowed", "refused"]);
    for (let n = 0; n < 4; n += 1) await x.walk();
    const id = held[0].subject.slice(4);
    expect(x.cut.runs.filter((t) => t === id)).toHaveLength(2);
    const other = held[1].subject.slice(4);
    expect(x.cut.runs.filter((t) => t === other)).toHaveLength(2);
    const left = (await x.rows()).map((a: any) => a.subject);
    expect(left).not.toContain(held[0].subject);
    expect(left).not.toContain(held[1].subject);
    expect(takes(await screen())).toBe(first.length - 2);
  });

  it.each([
    ["a client's person", { signer: { userId: "c", role: "client" },
      client: "c-1" }],
    ["nobody", null],
  ])("takes no press from %s", async (_n, who) => {
    const x = await rig();
    await x.walk();
    x.cut.on = false;
    for (let n = 0; n < 4; n += 1) await x.walk();
    const [row] = await x.rows();
    expect(await buyNewTake(who as never, CLIENT, row.subject))
      .toBe("refused");
    expect((await x.rows())[0].answer).toBeUndefined();
  });

  it("says a closed month bought nothing", async () => {
    const x = await rig();
    await x.walk();
    x.cut.on = false;
    for (let n = 0; n < 4; n += 1) await x.walk();
    const [row] = await x.rows();
    const id = row.subject.slice(4);
    const s = state.ports.store;
    const t = await s.get(CLIENT, "task", id);
    await s.replace(CLIENT, "task",
      { ...t.record, artifact: "content-calendar" }, t.version);
    state.ports.clock = { ...state.ports.clock, now: async () => ({
      ok: true, instant: "2027-03-10T06:00:00.000Z" }) };
    const f = new FormData();
    f.set("client", CLIENT);
    f.set("subject", row.subject);
    await release(f);
    expect(state.to).toBe("/team/queue?e=month-closed");
    expect((await x.rows()).map((a: any) => a.subject))
      .not.toContain(row.subject);
    state.lang = "en";
    const page = renderToStaticMarkup(await TeamQueue({
      searchParams: Promise.resolve({ e: "month-closed" }) }));
    expect(page).toContain("This month&#x27;s work is closed; nothing was "
      + "bought.");
  });

  it("says so when the rows cannot be read", async () => {
    await rig();
    state.ports.store.list = async () => ({ ok: false,
      code: "transaction-failed", message: "down" });
    expect(await screen()).toContain('data-testid="takes-failed"');
  });
});
