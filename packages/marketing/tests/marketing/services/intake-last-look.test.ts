// LEDGER 5dq: a ruling holds for the words it was given on, a yes is not
// taken over an unanswered message, and a reopen shuts the door at once.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES, marketingChatKey,
  type MarketingIntakeChatState }
  from "@payroll/contract";
import { marketingAsks, marketingListMissing, marketingPayNeeds,
  marketingReadLines }
  from "../../../src/marketing";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingIntakeKnown, marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { BRAND_NONE, BRIEF, chatRig, heldRig, CLIENT, GUARD, NEW_FLOOR,
  READBACK, YES,
  type Verdict } from "./intake-chat-kit";

type St = MarketingIntakeChatState;
const AT = "2026-12-07T09:00:00.000Z";
const OLD = "settled words 4432";
const NEW = "That is cancelled, we do not have it any more, 2025.";

/** Every line a team ruling can stand on, in every service. */
const RULED = MARKETING_INTAKE_SERVICES.flatMap((service) =>
  marketingIntakeSet(service).stages.flatMap((s) => s.questions)
    .filter((q) => q.field && q.answer !== "consent"
      && marketingIntakeKnown(service).includes(q.field))
    .map((q) => [service, q.field!] as const));

const settled = (service: St["service"], field: string) => ({
  client: CLIENT, order: "o-1", service, sector: "food-drink",
  floor: { [field]: { value: OLD, at: AT, said: "0" } },
  musts: { [field]: { words: "w", question: "q", said: "0",
    ruling: { row: "r", by: "account-manager", answer: `settled: ${OLD}`,
      value: OLD, said: "0" } } },
  turns: [{ from: "client", at: AT, text: "w" },
    { from: "agent", at: AT, text: `About ${field}?` },
    { from: "client", at: AT, text: NEW }],
  uploads: [], benchmarks: [], brief: {}, briefVersion: 1, status: "open",
  scenario: "new", study: null, ready: false, startedAt: AT }) as never as St;

describe("a team ruling and the client's later words on its line", () => {
  it.each(RULED)("%s %s: the ruling ends and the words are read",
    (service, field) => {
      const st = settled(service, field);
      const r = marketingFloorOf(st, { say: "", floor: [{ field,
        value: NEW }] } as never, AT);
      const now = { ...st, floor: r.floor,
        ...(r.musts ? { musts: r.musts } : {}) } as St;
      expect(now.musts?.[field]?.ruling).toBeUndefined();
      expect(now.floor[field]?.value).not.toBe(OLD);
      if (now.floor[field]) {
        expect(marketingReadLines(now).map((l) => l.field)).toContain(field);
      }
    });
});

const base = { say: `Noted. ${READBACK}`, brief: BRIEF,
  brandSource: BRAND_NONE, ...GUARD };
const READY = { ...base, floor: NEW_FLOOR, ready: true };
type Step = () => unknown;

/** A website chat the reviewer passed, before the client's yes. */
async function ready(...after: Step[]) {
  const steps = [() => ({ say: "Tell me." }), () => READY, ...after];
  const h = await heldRig(steps as never);
  await h.chat.start({ client: CLIENT, order: "o-1", service: "website" });
  const r = await h.chat.reply(CLIENT, "Here is everything.");
  if (!r.ok) throw new Error(r.message);
  expect(r.state.ready).toBe(true);
  return h;
}
const record = async (h: Awaited<ReturnType<typeof ready>>) => {
  const r = await h.r.ports.store.get(CLIENT, "intake-chat",
    marketingChatKey(CLIENT, "website"));
  if (!r.ok) throw new Error(r.message);
  return r.record;
};
const door = (h: Awaited<ReturnType<typeof ready>>) =>
  marketingListMissing(h.r.ports.store, CLIENT, "website", "o-1");

describe("a yes while the latest message is unanswered", () => {
  const refused = async (h: Awaited<ReturnType<typeof ready>>) => {
    const r = await h.chat.approve(CLIENT);
    expect(r.ok).toBe(false);
    expect(r.ok ? "" : r.message).toContain("not answered your last "
      + "message");
    expect((await record(h)).confirmedAt).toBeUndefined();
  };
  it("is refused when the agent is dead", async () => {
    const h = await ready(() => { throw new Error("dead"); });
    await h.chat.plain(CLIENT, "We closed the shop.");
    expect((await record(h)).ready).toBe(false);
    await refused(h);
  });
  it("is refused while the agent hangs", async () => {
    let free = () => {};
    const h = await ready(() => new Promise((done) => {
      free = () => done({ say: "Noted." });
    }));
    const said = h.chat.plain(CLIENT, "We closed the shop.");
    await expect.poll(async () => (await record(h)).turns.at(-1)?.text)
      .toBe("We closed the shop.");
    await refused(h);
    free();
    await said;
  });
});

/** The store dies right after its `n`th write, until `revive`. */
function mortal(store: Record<string, unknown>, n: number) {
  const was = { ...store };
  let writes = 0;
  let dead = false;
  for (const name of Object.keys(was)) {
    const own = was[name];
    if (typeof own !== "function") continue;
    const writing = ["create", "replace", "transaction", "put"]
      .includes(name);
    store[name] = async (...args: unknown[]) => {
      if (dead) throw new Error("killed");
      const out = await (own as (...a: unknown[]) => unknown)(...args);
      if (writing && ++writes === n) dead = true;
      return out;
    };
  }
  return { died: () => dead, revive: () => Object.assign(store, was) };
}

describe("a reopen", () => {
  it("shuts the door from its first write, wherever it dies", async () => {
    for (let n = 1; ; n++) {
      const h = await ready(() => ({ say: "What changes?" }));
      expect((await h.chat.approve(CLIENT)).ok).toBe(true);
      expect(await door(h)).toEqual([]);
      const life = mortal(h.r.ports.store as never, n);
      await h.chat.reopen(CLIENT, "our hours changed").catch(() => {});
      const died = life.died();
      life.revive();
      expect(await door(h), `killed after write ${n}`).not.toEqual([]);
      if (!died) break;
    }
  });
  it("is believed from the order where the chat lags", async () => {
    const h = await ready();
    expect((await h.chat.approve(CLIENT)).ok).toBe(true);
    const store = h.r.ports.store;
    const made = await store.create(CLIENT, "signup-order", { id: "o-1",
      client: CLIENT, period: { start: "2026-12-01", end: "2026-12-31",
        days: 31 }, lines: [{ kind: "service", description: "Site",
        quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
      grossFils: 100, state: "awaiting-payment", notices: [],
      createdAt: AT } as never);
    expect(made.ok ? "" : made.message).toBe("");
    expect(await door(h)).toContain("your yes to the whole website brief "
      + "as it is now");
  });
});

/** A website chat whose first ready turn gives these words on a line,
 * read by a reviewer that answers `proven` in turn. */
async function read(field: string, value: string,
  ...proven: NonNullable<Verdict["proven"]>[]) {
  const floor = NEW_FLOOR.map((f) => f.field === field
    ? { ...f, value } : f);
  const again = () => ({ say: "Which is it?", asksBack: field });
  const h = await chatRig([() => ({ say: "Tell me." }),
    () => ({ ...base, floor, ready: true }), again] as never,
  proven.map((p) => ({ ...YES, proven: p })));
  h.r.ports.files.read = (async () => ({ ok: true,
    bytes: new Uint8Array([1, 2, 3]) })) as never;
  await h.chat.start({ client: CLIENT, order: "o-1", service: "website" });
  await h.chat.reply(CLIENT, value);
  const rows = async () => (await marketingAsks(h.r.ports.store, CLIENT))
    .filter((a) => a.words.includes(`${field} is not in hand`));
  const st = await record(h as never);
  // no line of ours is added: the item is listed on their page
  const ours = st.turns.filter((t) => t.from === "agent"
    && t.text.includes("We still need your"));
  return { h, st, rows, ours, need: marketingPayNeeds(st) };
}

const NOT_HELD = ["no trade licence, cancelled in 2025",
  "Sorry, we have no licence", "We have none.", "in process",
  "applied, application 5567", "DED 4432"];

describe("a licence the sector needs closes on the reader's yes alone",
  () => {
    it.each(NOT_HELD)("stays shut on a no: %s", async (v) => {
      const x = await read("licence", v, { licence: "no" });
      expect(x.st.floor["licence"]).toBeUndefined();
      const [row, ...more] = await x.rows();
      expect(more).toEqual([]);
      expect(row!.words).toContain(v);
      expect(x.ours).toEqual([]);
      expect(x.need).toContain("licence");
      expect((await door(x.h as never)).join()).toContain("licence");
    });
    it("stays shut where the reader cannot tell", async () => {
      const x = await read("licence", "DED 4432", { licence: "unclear" });
      expect(x.st.floor["licence"]).toBeUndefined();
      expect(await x.rows()).toHaveLength(1);
    });
    it("asks the reader whether they hold it, and closes on yes",
      async () => {
        const x = await read("licence", "DED 4432, ends 2027",
          { licence: "yes" });
        const asked = x.h.reviews.flatMap((r) => r.lines ?? [])
          .find((l) => l.field === "licence");
        expect(asked?.prove).toContain("HOLD a valid licence");
        expect(x.st.floor["licence"]?.value).toBe("DED 4432, ends 2027");
        expect(await x.rows()).toEqual([]);
      });
  });

describe("the logo line closes on the reader's yes about the file", () => {
  const WORDS = "Here is our shop. We will send the logoFiles later.";
  it("stays open where the file is not shown to be their logo",
    async () => {
      const x = await read("logoFiles", WORDS, { logoFiles: "no" });
      expect(x.st.floor["logoFiles"]).toBeUndefined();
      expect(x.ours).toEqual([]);
      expect(x.need).toContain("logoFiles");
      expect((await door(x.h as never)).join()).toContain("logo");
    });
  it("is judged with the file beside the words", async () => {
    const x = await read("logoFiles", WORDS, { logoFiles: "yes" });
    const asked = x.h.reviews.flatMap((r) => r.lines ?? [])
      .find((l) => l.field === "logoFiles");
    expect(asked?.file).toMatchObject({ name: "logo.png" });
    expect(asked?.picture).toEqual({ mediaType: "image/png",
      bytes: new Uint8Array([1, 2, 3]) });
    expect(asked?.said.join(" ")).toContain("Here is our shop");
    expect(x.st.floor["logoFiles"]?.file).toBe("evidence/logo.png");
  });
});
