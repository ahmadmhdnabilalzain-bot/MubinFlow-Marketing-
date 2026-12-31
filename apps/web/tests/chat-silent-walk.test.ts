// One walk through the app's own road with a silent seat: the reply goes
// by `threadSay` and `postTalk` to the desk and the real chats over a
// real host. The words are kept, the client is told so, and the answer
// comes by the clock with no further act of theirs.
import { marketingChatKey } from "@payroll/contract";
import { vi, afterAll, beforeAll, describe, expect, it } from "vitest";
import { recordTurns, setChatPeople } from "../src/server/chat";
import { noChatReviewer } from "../src/server/chat-run";
import { threadSay } from "../src/server/data/mine-thread";
import { setAdjustAgent } from "../src/server/job-change";
import { setConceptAgent } from "../src/server/concept-say";
import { sayConcepts } from "../src/server/data/mine-concept-chat";
import { desk } from "../src/server/chat-desk-host";
import { postFiles, postTalk } from "../src/server/chat-desk-post";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews } from "./concept-seed";
import { seedThread } from "./thread-world";
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";

process.env["MARKETING_AUTH"] = "scripted";
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
let down = false;
const owner = () => ({ ...w.owner, client: CLIENT });
const quietly = () => { if (down) throw noAnswer("quiet"); };

beforeAll(async () => {
  w = await jobWorld();
  // the looker is one of the people the runner gives; the setter's type
  // does not name it
  const people = { agent: async () => {
    quietly();
    return { say: "Answered at last." };
  }, looker: async () => {
    quietly();
    return { shows: "a shop front", own: true, sharp: true,
      privateData: false };
  }, reader: async ({ extension }: { extension: string }) => {
    quietly();
    return extension === "txt"
      ? { ok: true as const, text: "password: Zx9!kq27pLm44" }
      : { ok: false as const, reason: "unreadable" as const };
  }, reviewer: noChatReviewer, watch: { notify: async () => {},
    read: async () => ({ ok: true, lost: false, reason: "",
      words: "I have read it and it may go." }) } };
  setChatPeople(people);
  setConceptAgent(async () => {
    quietly();
    return { say: "What is missing for you?" };
  });
  setAdjustAgent(async () => {
    quietly();
    return { say: "I will make it larger. Shall I?" };
  });
  await seedThread(w, { build: true });
}, 120_000);
afterAll(async () => {
  vi.useRealTimers();
  await w?.kit.close();
});

const rows = async (chat: string) => {
  const l = await w.kit.ports.store.list(CLIENT, "alarm",
    (a) => a.subject.startsWith(`chat ${chat} silent`));
  return l.ok ? l.records.map((x) => x.record) : [];
};
const open = async (chat: string) =>
  (await rows(chat)).filter((x) => !x.closedAt);
const viewOf = async (talk: string) => (await desk()).view(CLIENT, talk);
const later = async (minutes: number) => {
  vi.setSystemTime(Date.now() + minutes * 60_000);
  await (await desk()).sweep();
};
async function walk(talk: string, send: () => Promise<unknown>,
  chat: string, answer: string, words = "Make it larger") {
  const said = () => turnsOf(talk);
  vi.useFakeTimers({ toFake: ["Date"] });
  down = true;
  await send();
  expect(await viewOf(talk)).toMatchObject({ busy: true, quiet: true });
  await later(11);
  await later(60);
  expect(await open(chat)).toHaveLength(1);
  down = false;
  await later(6 * 60);
  expect(await viewOf(talk)).toMatchObject({ busy: false });
  expect((await said()).at(-1)).toBe(answer);
  expect(await open(chat)).toEqual([]);
  expect((await said()).filter((x) => x === words)).toHaveLength(1);
}
const turnsOf = async (talk: string) => {
  if (!talk.startsWith("adjust:")) {
    return (await recordTurns(CLIENT, talk)).map((t) => t.text);
  }
  const g = await w.kit.ports.store.get(CLIENT, "adjust-chat", w.job);
  return g.ok ? g.record.turns.map((t) => t.text) : [];
};

describe("a silent seat, end to end", () => {
  it("the intake chat", async () => {
    await walk("website", () => threadSay(w.owner, CLIENT,
      { chat: "intake" }, "Make it larger"), "intake/website",
    "Answered at last.");
  });
  it("a picture in the intake chat waits, then is looked at",
    async () => {
      await walk("website", async () => {
        expect(await postFiles(owner(), "website",
          { id: "m-file", text: "Our shop" }, [{ name: "front.png",
            bytes: new Uint8Array([137, 80, 78, 71]) }]))
          .toEqual({ ok: true });
        await vi.waitFor(async () => expect((await viewOf("website"))
          .quiet).toBe(true));
      }, "intake/website", "Answered at last.", "Our shop");
      const g = await w.kit.ports.store.get(CLIENT, "intake-chat",
        marketingChatKey(CLIENT, "website"));
      const ref = g.ok ? g.record.uploads.at(-1)!.ref : "";
      expect((await w.kit.ports.files.read(CLIENT, ref)).ok).toBe(true);
      expect(g.ok && g.record.uploads.at(-1)).toMatchObject({ read: true,
        summary: "a shop front" });
    });
  it("a held file found to hold a password: the client is told",
    async () => {
      down = true;
      vi.useFakeTimers({ toFake: ["Date"] });
      expect(await postFiles(owner(), "website", { id: "m-secret",
        text: "Our notes" }, [{ name: "notes.txt",
        bytes: new TextEncoder().encode("anything") }]))
        .toEqual({ ok: true });
      await vi.waitFor(async () => expect((await viewOf("website"))
        .quiet).toBe(true));
      down = false;
      await later(6 * 60);
      const codes = (await viewOf("website")).extras.map((x) => x.code);
      expect(codes).not.toContain("secret");
      const g = await w.kit.ports.store.get(CLIENT, "intake-chat",
        marketingChatKey(CLIENT, "website"));
      expect(g.ok ? g.record.turns.filter((t) => t.from === "agent"
        && t.text.startsWith("notes.txt was not kept, because")) : [])
        .toHaveLength(1);
      const up = g.ok ? g.record.uploads.at(-1)! : undefined;
      expect(up?.summary).toContain("was not kept");
      expect((await w.kit.ports.files.read(CLIENT, up!.ref)).ok)
        .toBe(false);
    });
  it("the concept chat over the API waits the same way", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    await seedPreviews(w.kit, w.job);
    const f = loadFixture("website-concept");
    // what the concept cites is on file, under the client's yes
    const made = await createCited(w.kit.ports.store, CLIENT,
      { client: CLIENT, jobNumber: w.job, envelope: {
        ...(f["envelope"] as object), client: CLIENT, version: 50,
        status: "signed-off" }, body: f["body"] } as never);
    expect(made.ok).toBe(true);
    await payOrder(w.kit, w.orderId);
    down = true;
    const talk = `concept:${w.job}:${w.orderId}`;
    const r = await sayConcepts(owner(), CLIENT, w.orderId,
      "Make it larger");
    expect(r).toMatchObject({ ok: false, code: "agent-silent" });
    expect(await viewOf(talk)).toMatchObject({ busy: true, quiet: true });
    down = false;
    await later(11);
    expect(await viewOf(talk)).toMatchObject({ busy: false });
    const g = await w.kit.ports.store.get(CLIENT, "concept-chat", w.job);
    expect(g.ok && g.record.turns.map((t) => t.text))
      .toEqual(["Make it larger", "What is missing for you?"]);
  });
  it("the change chat", async () => {
    const talk = `adjust:${w.job}`;
    await walk(talk, async () => {
      expect(await postTalk(owner(), talk,
        { id: "m-change", text: "Make it larger" })).toEqual({ ok: true });
      await vi.waitFor(async () => expect((await viewOf(talk)).quiet)
        .toBe(true));
    }, `adjust/${w.job}`, "I will make it larger. Shall I?");
  });
});
