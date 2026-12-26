// The "words of client X unread" alarm has a way out at both real doors,
// the account manager's tool and the worker service. Answered with the
// words still unreadable, it is raised again: once per answer.
import { describe, expect, it } from "vitest";
import { marketingClientWords } from "@payroll/marketing/marketing";
import { CLIENT, runFor } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { refused } from
  "../../marketing/tests/marketing/services/refused-kit";
import { call, type Rig } from
  "../../marketing/tests/marketing/services/talk-kit";
import { answerAlarm } from "../src";

const FIRST = `words of ${CLIENT} unread`;
const SAID = "I am asking the client for them today.";

type Door = (r: Rig, subject: string) => Promise<boolean>;
const worker: Door = (r, subject) => answerAlarm(
  { store: r.ports.store,
    now: async () => "2026-12-21T09:00:00.000Z" } as never,
  CLIENT, "talk-held", subject, { kind: "action", words: SAID });
const tool: Door = async (r, subject) => {
  const am = await runFor(r, "account-manager", "start", "client-update");
  return (await call(am.host, "alarm_answer", { kind: "talk-held", subject,
    answer: { kind: "action", words: SAID } })).ok;
};

async function open(r: Rig) {
  const got = await r.ports.store.list(CLIENT, "alarm", (a) =>
    a.subject.startsWith(FIRST) && a.answer === undefined);
  if (!got.ok) throw new Error(got.message);
  return got.records.map((x) => x.record.subject);
}

/** The store with the client's chats out of reach. */
const down = (store: Rig["ports"]["store"]) => new Proxy(store, {
  get: (s, k) => k !== "list" ? Reflect.get(s, k).bind(s)
    : (c: string, kind: string, keep: never) => kind === "intake-chat"
      ? Promise.resolve({ ok: false, message: "the chats are down" })
      : s.list(c, kind as never, keep) });

describe.each([["worker service", worker], ["account manager's tool", tool]])(
  "a client's words unread, at the %s door", (_name, door) => {
    it("is answered there, and raised again while still unread",
      async () => {
        const { r } = await refused();
        const ruled = () => marketingClientWords(down(r.ports.store),
          CLIENT);
        const miss = () => expect(ruled()).rejects.toThrow(/are down/);
        await miss();
        await miss();
        expect(await open(r)).toEqual([FIRST]);
        expect(await door(r, FIRST)).toBe(true);
        expect(await open(r)).toEqual([]);
        await miss();
        await miss();
        expect(await open(r)).toEqual([`${FIRST} #2`]);
        expect(await door(r, `${FIRST} #2`)).toBe(true);
        await miss();
        expect(await open(r)).toEqual([`${FIRST} #3`]);
        // the words are there: the ruling goes on, nothing new is raised
        await door(r, `${FIRST} #3`);
        expect(await marketingClientWords(r.ports.store, CLIENT,
          { goal: "more walk-ins" })).toContain("more walk-ins");
        expect(await open(r)).toEqual([]);
      });
  });
