// Rows about a client's figures: what closes each, a real check on "dealt
// with"; an answered row is being carried out; typed words are never lost.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  marketingMemoryHost, marketingRowSeen,
} from "@payroll/marketing/marketing";
import TeamQueue from "../src/app/team/queue/page";
import { answerRow } from "../src/server/team/answer-row";

const AT = "2026-12-20T09:00:00.000Z";
const C = "c1";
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

const row = (kind: string, subject: string, more: object = {}) => ({
  client: C, kind, subject, raisedAt: AT, answerBy: AT,
  owner: "account-manager", figures: `about ${subject}`,
  clientWords: "Looked at.", ...more });

beforeEach(async () => {
  state.ports = marketingMemoryHost({ start: AT }).ports;
  for (const r of [row("days-not-read", "instagram/2026-12-17"),
    row("post-behind", "p1"), row("spend-pace", "camp-1"),
    row("talk-held", "list 1a J-1 paid:x 2026", { shelf: "run",
      answer: { by: "account-manager", at: AT, kind: "action",
        words: "Go.", reply: { do: "go-on" } } })]) {
    await state.ports.store.create(C, "alarm", r as never);
  }
});

const page = async () => renderToStaticMarkup(await TeamQueue(
  { searchParams: Promise.resolve({}) }));
const read = async (key: string) =>
  (await state.ports.store.get(C, "alarm", key)).record;
const press = async (key: string, choice: string, more: object = {}) => {
  const a = await read(key);
  return answerRow(seat as never, { client: C, key, subject: a.subject,
    press: choice, words: "Looked at it.", seen: marketingRowSeen(a),
    ...more });
};

describe("a row about figures", () => {
  it("says what closes it, with a check where one can be made",
    async () => {
      const html = await page();
      expect(html).toContain("Closes by itself when a day is read again");
      expect(html).toContain("Nothing in the product closes this row yet");
      expect(html.match(/value="dealt"/g)).toHaveLength(2);
    });

  it("stays, saying so, while the cause stands; goes when it is gone",
    async () => {
      const key = "days-not-read/instagram/2026-12-17";
      const no = await press(key, "dealt");
      expect(no.is).toBe("refused");
      expect(no.why).toContain("no day of instagram has been read");
      expect((await read(key)).noted[0].words).toBe("Looked at it.");
      const made = await state.ports.store.create(C, "daily-reading", {
        client: C,
        platform: "instagram", day: "2026-12-19", state: "read",
        figures: Object.fromEntries(["reach", "views", "profileVisits",
          "followers", "likes", "comments", "shares", "saves",
          "interactions", "linkTaps"].map((k) => [k, 1])), readAt: AT,
        source: { platform: "instagram", via: "scripted" } } as never);
      expect(made).toMatchObject({ ok: true });
      expect((await press(key, "dealt")).is).toBe("ok");
      expect((await read(key)).closedAt).toBeDefined();
    });
});

describe("an answered row", () => {
  it("is being carried out: no press, nobody to answer", async () => {
    const html = await page();
    expect(html).toContain("Answered, being carried out");
    const card = html.split('data-testid="open-row"')
      .find((x) => x.includes("paid:x"))!;
    expect(card).not.toContain('name="press"');
    expect(card).not.toContain("To answer");
  });
});
