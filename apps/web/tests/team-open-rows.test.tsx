// Every open row, whoever is to answer it, is on the team's screen with its
// words, client, order and age; the overview counts the same rows; no
// client's seat reads them.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import TeamQueue from "../src/app/team/queue/page";
import { standingBoard } from "../src/server/data/standing";
import { openRows } from "../src/server/team/open-rows";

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

const row = (client: string, subject: string, more: object = {}) => ({
  client, kind: "talk-held", subject, raisedAt: AT, answerBy: AT,
  owner: "account-manager", figures: `held: ${subject}`,
  clientWords: "Your account manager has been told.", ...more });

beforeAll(async () => {
  const ports = marketingMemoryHost({ start: AT }).ports;
  state.ports = ports;
  for (const r of [
    row("c1", "sent back J-1 p1", { words: "Make the sign blue." }),
    row("c1", "run J-2 p2", { owner: "operations-manager" }),
    row("c2", "picture J-3 p3"),
    row("c2", "picture J-4 p4", { closedAt: AT }),
    row("c2", "list J-5 p5", { answer: { by: "account-manager", at: AT,
      kind: "reason", words: "Do not buy it.", reply: { do: "stop" } } }),
  ]) await ports.store.create(r.client, "alarm", r as never);
});

describe("the team's screen", () => {
  it("lists every open row with its words, client, order and age",
    async () => {
      const html = renderToStaticMarkup(await TeamQueue(
        { searchParams: Promise.resolve({}) }));
      for (const s of ["Make the sign blue.", "held: run J-2 p2", "J-1",
        "J-3", "J-5", "operations-manager", "c2"]) expect(html).toContain(s);
      expect(html).not.toContain("J-4");
      expect(html).not.toContain("has been told");
    });

  it("counts the same rows in the overview", async () => {
    const list = await openRows(seat as never);
    const got = await standingBoard(seat as never);
    const count = got.ok ? got.value.reduce((n, r) => n + r.openAlarms, 0)
      : -1;
    expect([list!.length, count]).toEqual([4, 4]);
  });

  it("shows a client's person nothing", async () => {
    expect(await openRows({ ...seat, client: "c1" } as never)).toBeNull();
  });
});
