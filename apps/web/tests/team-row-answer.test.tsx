// Both managers silent: a person answers the row from the team's screen,
// by the road the account manager's answer takes; once, and never a
// client's seat.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  marketingMemoryHost, marketingRowSeen,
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
vi.mock("../src/server/team/lost-takes", () => ({
  lostTakes: async () => [] }));

const C = "c1";
const row = (subject: string, more: object = {}) => ({ client: C,
  kind: "talk-held", subject, raisedAt: AT, answerBy: AT,
  owner: "account-manager", figures: `held: ${subject}`,
  clientWords: "Your account manager has been told.", shelf: "run",
  escalatedAt: AT, escalatedTo: "operations-manager", ...more });

const read = async (subject: string) => {
  const got = await state.ports.store.get(C, "alarm",
    `talk-held/${subject}`);
  return got.record;
};
const press = async (subject: string, choice: string, as: any = seat,
  seen?: string) => answerRow(as, { client: C, subject, press: choice,
  words: "Spoke to them.", seen: seen
    ?? marketingRowSeen(await read(subject)) }).then((r) => r.is);

const LIST = "list 1a J-1 social-paper x";
beforeEach(async () => {
  state.ports = marketingMemoryHost({ start: AT }).ports;
  for (const r of [row(LIST), row("maker 1 copy-deliverable",
    { shelf: "client-words" }), row("picture J-3 p3",
    { shelf: "client-words" })]) {
    await state.ports.store.create(C, "alarm", r as never);
  }
});

describe("answering a row from the team's screen", () => {
  it("shows each row its answers, and that one of them buys", async () => {
    const html = renderToStaticMarkup(await TeamQueue(
      { searchParams: Promise.resolve({}) }));
    for (const s of ["value=\"goOn\"", "value=\"settled\"",
      "value=\"stop\"", "buys the piece once more"]) {
      expect(html).toContain(s);
    }
  });

  it("names who has it now, and takes words where only words do",
    async () => {
      await state.ports.store.create(C, "alarm", row("talk 9 @1",
        { shelf: "search",
          escalatedAt: "2026-12-15T09:00:00.000Z" }) as never);
      const html = renderToStaticMarkup(await TeamQueue(
        { searchParams: Promise.resolve({}) }));
      // both managers silent: a person of the team
      expect(html).toContain("a person of the team");
      expect(html).not.toContain("<bdi>account-manager</bdi>");
      expect(html).toContain("value=\"words\"");
    });

  it("shows what the team was told, linked to its row", async () => {
    await state.ports.notify.put(C, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["team-queue", "row", LIST],
      idempotencyKey: "row-notice-1" });
    const html = renderToStaticMarkup(await TeamQueue(
      { searchParams: Promise.resolve({}) }));
    expect(html).toContain("Come to the team");
    expect(html).toContain(`href="/team/queue#row-${
      encodeURIComponent(LIST)}"`);
  });

  it("takes a goOn once, however often it is pressed", async () => {
    const seen = marketingRowSeen(await read("maker 1 copy-deliverable"));
    expect(await press("maker 1 copy-deliverable", "goOn", seat, seen))
      .toBe("ok");
    expect(await press("maker 1 copy-deliverable", "goOn", seat, seen))
      .toBe("moved");
    expect((await read("maker 1 copy-deliverable")).goOns).toBe(1);
  });

  it("asks what the client reads only where they hear it", async () => {
    const html = renderToStaticMarkup(await TeamQueue(
      { searchParams: Promise.resolve({}) }));
    expect(html.match(/name="forClient"/g)).toHaveLength(1);
    const said = (forClient: string) => read("maker 1 copy-deliverable")
      .then((r) => answerRow(seat as never, { client: C, press: "settled",
        subject: r.subject, words: "Leave it.", forClient,
        seen: marketingRowSeen(r) })).then((r) => r.is);
    expect(await said("Several agents worked on it.")).toBe("unfit");
    expect((await read("maker 1 copy-deliverable")).answer).toBeUndefined();
  });

  it("takes a stop: nothing bought, the row stays and says it", async () => {
    expect(await press(LIST, "stop")).toBe("ok");
    const after = await read(LIST);
    expect([after.closedAt, after.answer.reply.do])
      .toEqual([undefined, "stop"]);
    const html = renderToStaticMarkup(await TeamQueue(
      { searchParams: Promise.resolve({}) }));
    expect(html).toContain("Spoke to them.");
  });

  it("closes a row that is dealt with", async () => {
    expect(await press("picture J-3 p3", "settled")).toBe("ok");
    expect((await read("picture J-3 p3")).closedAt).toBeDefined();
  });

  it("refuses a client's seat, and an answer the row has not", async () => {
    expect(await press(LIST, "goOn", { ...seat, client: C }))
      .toBe("refused");
    expect(await press(LIST, "settled")).toBe("refused");
    expect((await read(LIST)).answer).toBeUndefined();
  });
});
