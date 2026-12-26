// The scheduler hands a worker's note on only while no talk about it is
// open; once confirmed it goes, once.
import { describe, expect, it } from "vitest";
import { C, scheduler, world } from "./sched-kit";

const AT = "2026-12-01T09:00:00Z";
const http = (async () => ({ status: 200, headers: {},
  body: new Uint8Array() })) as never;

describe("a worker's note at hand-over", () => {
  it("is held while a talk of its order is open, then sent once",
    async () => {
      const w = await world("none-yet");
      const s = scheduler(w, http);
      const notes = [{ key: `${C}/social/o1/ready`, value: { client: C,
        key: "social/o1/ready", kind: "stage", en: "Ready.",
        ar: "جاهز." } }];
      s.deps.records.list = async () => notes as never;
      const talk = { id: "t-1", client: C, n: 1, channel: "consult",
        asker: "copywriter", to: "seo-specialist", askerTask: "a1",
        consultTask: "c1", question: "Which?", state: "open",
        askedAt: AT, order: "o1",
        turns: [{ by: "copywriter", kind: "ask", text: "Which?",
          at: AT }] };
      expect((await w.store.create(C, "consult", talk as never)).ok).toBe(true);
      await s.run();
      expect(s.channel.sent).toHaveLength(0);
      const g: any = await w.store.get(C, "consult", "t-1");
      await w.store.replace(C, "consult", { ...g.record,
        state: "confirmed", answer: "Yes.", answeredAt: AT }, g.version);
      await s.run();
      await s.run();
      expect(s.channel.sent).toHaveLength(1);
    });

  it("is sent once when the run dies between sending and marking it",
    async () => {
      const w = await world("none-yet");
      const s = scheduler(w, http);
      const notes = [{ key: `${C}/social/o1/ready`, value: { client: C,
        key: "social/o1/ready", kind: "stage", en: "Ready.",
        ar: "جاهز." } }];
      s.deps.records.list = async () => notes as never;
      const put = s.deps.records.put;
      let dies = true;
      s.deps.records.put = async (c, k, v) => {
        if (dies && c === "client-message-handed") {
          dies = false;
          throw new Error("died after sending");
        }
        return put(c, k, v);
      };
      await s.run();
      await s.run();
      await s.run();
      expect(s.channel.sent).toHaveLength(1);
      expect(await s.deps.records.get("client-message-handed",
        `${C}/social/o1/ready`)).toBeDefined();
    });
});
