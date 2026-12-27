// Every kind of row a raiser files has a door on the team's page: its own
// words shown, its buttons, and a box for words that never loses them.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  marketingMemoryHost, marketingRowButtons, marketingRowSeen,
} from "@payroll/marketing/marketing";
import TeamQueue from "../src/app/team/queue/page";
import { answerRow } from "../src/server/team/answer-row";

const AT = "2026-12-20T09:00:00.000Z";
const state = vi.hoisted(() => ({ ports: null as any }));
const seat = { signer: { userId: "operator-u1", role: "operator" },
  client: null, reader: "operator" };
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: state.ports }) }));
vi.mock("../src/server/owner/page", () => ({
  screenLang: async () => "en" }));
vi.mock("../src/server/team/access", async (real) => ({
  ...await real<object>(), requireTeam: async () => seat,
  personOf: () => ({ id: "u1" }) }));
vi.mock("../src/server/team/queue", () => ({
  teamQueue: async () => [], teamMove: async () => ({ ok: true }),
  teamRetryLaunch: async () => true }));

const C = "c1";
type Kind = [subject: string, shelf: string, more?: object];
const KINDS: Kind[] = [
  ["chat o-9-website", "chat"], ["talk watch-o-9-1", "run",
    { shelf: undefined, ofTalk: "watch-o-9-1" }],
  ["setup c1", "run"], ["chat website @2026-12-20", "run"],
  ["list 1a J-1 social-paper x", "run"], ["run o-9/build", "run"],
  ["run 1f2e3d", "run"], ["run J-1 wish-judge/p1", "run"],
  ["run J-1 set-face/p1", "run"], ["run J-1 part-missing/p1", "run"],
  ["run J-1 build-review/p1", "run"], ["film o-9 v1", "run"],
  ["new date ch1", "client-words"], ["maker ch1 copy", "client-words"],
  ["ceiling o-9", "client-words"], ["held t1", "client-words"],
  ["sent back ch1", "client-words"], ["unmade ch1 copy", "client-words"],
  ["unchanged ch1", "client-words"], ["export p1", "client-words"],
  ["not taken p1", "client-words"], ["picture J-3 p3", "client-words"],
  ["past allowance ab", "client-words"], ["send p1", "client-words"],
  ["too late p1", "client-words"], ["consent words k", "client-words"],
  ["consent asks k", "client-words"], ["piece k", "client-words"],
  ["pictures k", "client-words"], ["order pictures k", "client-words"],
  ["unread 1a 2026", "run"], ["order-file o-9", "run"],
  ["run J-9 paid:ab12 2026-12-20", "run"],
  ["list 1a J-9 paid:ab12 2026-12-20", "run"],
  ["run J-9 website-build/opening/talk 2026-12-20", "run"]];

const rowOf = ([subject, shelf, more]: Kind) => ({ client: C,
  kind: "talk-held" as const, subject, raisedAt: AT, answerBy: AT,
  owner: "account-manager" as const, figures: `held: ${subject}`,
  clientWords: "Held.", shelf, ...more });

async function world(kind: Kind) {
  state.ports = marketingMemoryHost({ start: AT }).ports;
  await state.ports.store.create(C, "alarm", rowOf(kind) as never);
  const read = async () => (await state.ports.store.get(C, "alarm",
    `talk-held/${kind[0]}`)).record;
  return { read };
}

describe("rows that wait on a paid send or a build", () => {
  it.each(["run J-9 paid:ab12 2026-12-20",
    "run J-9 website-build/opening/talk 2026-12-20"])(
    "%s: a go on button, and no stop that does nothing", async (s) => {
      const w = await world([s, "run"]);
      expect(marketingRowButtons(await w.read()).map((b) => b.press))
        .toEqual(["goOn", "words"]);
      const html = renderToStaticMarkup(await TeamQueue(
        { searchParams: Promise.resolve({}) }));
      expect(html).toContain("A stop is only noted here");
    });
});

const table: string[] = [];
describe.each(KINDS.map((k) => [k[0], k] as const))("row %s",
  (_name, kind) => {
    it("shows its words, a box, and keeps what is typed", async () => {
      const w = await world(kind);
      const html = renderToStaticMarkup(await TeamQueue(
        { searchParams: Promise.resolve({}) }));
      expect(html).toContain(`held: ${kind[0]}`);
      expect(html).toContain('name="words"');
      const presses = marketingRowButtons(await w.read())
        .map((b) => b.press);
      expect(presses).toContain("words");
      for (const press of presses) {
        const x = await world(kind);
        const got = await answerRow(seat as never, { client: C,
          subject: kind[0], press, words: "ok", date:
            "2027-01-14T18:00", round: 0,
          seen: marketingRowSeen(await x.read()) });
        const row = await x.read();
        const kept = row.answer?.words === "ok"
          || (row.noted ?? []).some((n: any) => n.words === "ok");
        table.push(`${kind[0]} | ${press} | ${got.is} | ${row.closedAt
          ? "closed" : "open"} | ${kept ? "kept" : "-"} | ${got.why ?? ""}`);
        // taken or refused aloud; the words stay unless nothing reads it
        expect(["ok", "noted", "refused"]).toContain(got.is);
        if (got.is === "refused") expect(got.why).toBeTruthy();
        expect(kept, `${press}: ${got.why ?? got.is}`).toBe(true);
        if (press === "words") expect(["ok", "noted"]).toContain(got.is);
      }
    });
  });

describe("the table", () => {
  it("is printed when asked", () => {
    if (process.env.ROWS_TABLE) console.log(table.join("\n"));
    expect(table.length).toBeGreaterThan(KINDS.length);
  });
});
