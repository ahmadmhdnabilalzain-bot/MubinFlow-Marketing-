import { MARKETING_NO_LIST_SHOWN }
  from "@payroll/marketing/marketing";
import { holding }
  from "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { memoryRecords, type SearchOrder }
  from "@payroll/marketing-worker-service";
import { chatAct, noChatReviewer } from "../src/server/chat-run";
import { siteOf, startSearchFromChat } from "../src/server/search-start";
import { allOf, opening, yesReviewer, STORY } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { DIFFERENCE, POSITIONING } from "./positioning-fixture";

// no page here: the test declares that it shows no list
const shownNone = { shown: MARKETING_NO_LIST_SHOWN };

const at = "2026-12-20T09:00:00.000Z";
const agent = async () => ({ say: "Thank you." });

describe("the search chat becomes a search order", () => {
  it("reads the address the client said", () => {
    expect(siteOf("example.ae please")).toBe("https://example.ae/");
    expect(siteOf("https://shop.example.ae/en")).toContain("shop.example.ae");
    expect(siteOf("none")).toBeNull();
    expect(siteOf("")).toBeNull();
    expect(siteOf(undefined)).toBeNull();
  });
  it("starts nothing for another service or an open chat", async () => {
    const ports = marketingMemoryHost({ start: at }).ports;
    const records = memoryRecords();
    expect(await startSearchFromChat(ports, records, "c1"))
      .toEqual({ started: false, why: "no-chat" });
    await chatAct(ports, { agent, reviewer: noChatReviewer },
      { kind: "start", client: "c1", order: "o-1",
        service: "search-optimisation" });
    expect(await startSearchFromChat(ports, records, "c1"))
      .toEqual({ started: false, why: "not-handed-over" });
    await chatAct(ports, { agent, reviewer: noChatReviewer },
      { kind: "start", client: "c2", order: "o-2", service: "website" });
    expect((await startSearchFromChat(ports, records, "c2")).started)
      .toBe(false);
    expect(await records.list("search-order")).toEqual([]);
  });
  it("starts nothing on Arabic only while it cannot be whole", async () => {
    const ports = marketingMemoryHost({ start: at }).ports;
    const records = memoryRecords();
    await chatAct(ports, { agent, reviewer: noChatReviewer },
      { kind: "start", client: "c1", order: "o-1",
        service: "search-optimisation" });
    const r = await ports.store.get("c1", "intake-chat",
      "c1/search-optimisation");
    if (!r.ok) throw new Error("no chat");
    await ports.store.replace("c1", "intake-chat",
      { ...r.record, status: "handed-over",
        floor: { ...r.record.floor, site: { value: "example.ae", at },
          language: { value: "Arabic only", at } } }, r.version);
    expect(await startSearchFromChat(ports, records, "c1"))
      .toEqual({ started: false, why: "arabic-not-ready" });
    expect(await records.list("search-order")).toEqual([]);
  });
  it("starts nothing when no language was said (5bf)", async () => {
    const ports = marketingMemoryHost({ start: at }).ports;
    const records = memoryRecords();
    await chatAct(ports, { agent, reviewer: noChatReviewer },
      { kind: "start", client: "c1", order: "o-1",
        service: "search-optimisation" });
    const r = await ports.store.get("c1", "intake-chat",
      "c1/search-optimisation");
    if (!r.ok) throw new Error("no chat");
    await ports.store.replace("c1", "intake-chat",
      { ...r.record, status: "handed-over",
        floor: { ...r.record.floor, site: { value: "example.ae", at } } },
      r.version);
    expect(await startSearchFromChat(ports, records, "c1"))
      .toEqual({ started: false, why: "no-language" });
    expect(await records.list("search-order")).toEqual([]);
  });
  it("starts the order from a signed chat, once, brief done", async () => {
    const ports = marketingMemoryHost({ start: at }).ports;
    const records = memoryRecords();
    await chatAct(ports, { agent, reviewer: noChatReviewer },
      { kind: "start", client: "c1", order: "o-1",
        service: "search-optimisation" });
    // the chat is signed: the state a hand-over leaves behind
    const r = await ports.store.get("c1", "intake-chat",
      "c1/search-optimisation");
    if (!r.ok) throw new Error("no chat");
    const w = await ports.store.replace("c1", "intake-chat",
      { ...r.record, status: "handed-over",
        floor: { ...r.record.floor, site: { value: "example.ae", at },
          language: { value: "English and Arabic", at } } },
      r.version);
    expect(w.ok).toBe(true);
    const a = await startSearchFromChat(ports, records, "c1");
    expect(a).toEqual({ started: true, order: "o-1",
      site: "https://example.ae/" });
    await startSearchFromChat(ports, records, "c1");
    const all = await records.list<SearchOrder>("search-order");
    expect(all).toHaveLength(1);
    expect(all[0]!.value.done).toContain("brief");
    // the client's answer rules the order (5bf)
    expect(all[0]!.value.languages).toEqual(["en", "ar"]);
    expect(all[0]!.value.site).toBe("https://example.ae/");
  });
});

describe("from the chat to a started search order", () => {
  it("a client who says yes, signs and hands over gets an order",
    async () => {
      const ports = marketingMemoryHost({ start: at }).ports;
      const records = memoryRecords();
      const list = ["a technical and answer-engine audit",
        "a change set in English and Arabic"];
      const fields = allOf("search-optimisation", [
        { field: "site", value: "example.ae" },
        { field: "language", value: "both" }]);
      let n = 0;
      const turn = async () => (n++ === 0 ? { say: "Tell me more." }
        : { say: `Shall I send this? ${DIFFERENCE}. We deliver: `
          + `${list.join(", ")}.`, positioning: POSITIONING,
          floor: fields, ready: true,
          brief: [{ heading: "The business", text: "A bakery." }],
          benchmarks: [],
          assets: { copy: true, photos: false, logo: false },
          deliverables: list,
          needs: [{ id: "offer", what: "What is sold", step: "audit",
            why: "the audit needs it", without: "it is guessed",
            must: true, way: "known", status: "met" }],
          sector: { words: "A home bakery.", id: "food-drink" } });
<<<<<<< HEAD
      const who = { agent: holding(turn as never), records,
        reviewer: async () => ({ enough: true, gaps: [] }) };
||||||| merged common ancestors
      const who = { agent: turn as never, records,
        reviewer: async () => ({ enough: true, gaps: [] }) };
=======
      const who = { agent: opening(turn as never), records,
        reviewer: yesReviewer };
>>>>>>> origin/claude/w-fourth-join
      const act = (a: Parameters<typeof chatAct>[2]) =>
        chatAct(ports, who, a);
      await act({ kind: "start", client: "c9", order: "o-9",
        service: "search-optimisation" });
      const said = await act({ kind: "reply", client: "c9",
        service: "search-optimisation",
        text: `everything, in one go. I like example.com/cakes. ${STORY}` });
      expect(said).toEqual({ ok: true });
      expect((await act({ kind: "confirm", ...shownNone, client: "c9",
        service: "search-optimisation",
        text: "Confirmed" })).ok).toBe(true);
      const sent = await act({ kind: "hand-over", client: "c9",
        service: "search-optimisation" });
      // the hand-over itself files the order: nothing else calls it
      expect(sent).toEqual({ ok: true, machine: "search-order" });
      const all = await records.list<SearchOrder>("search-order");
      expect(all).toHaveLength(1);
      expect(all[0]!.value.site).toBe("https://example.ae/");
      expect(all[0]!.value.done).toContain("brief");
    });
  it("a hand-over for another service files no search order",
    async () => {
      const ports = marketingMemoryHost({ start: at }).ports;
      const records = memoryRecords();
      const who = { agent: agent as never, records,
        reviewer: noChatReviewer };
      await chatAct(ports, who, { kind: "start", client: "c8",
        order: "o-8", service: "website" });
      await chatAct(ports, who, { kind: "hand-over", client: "c8" });
      expect(await records.list("search-order")).toHaveLength(0);
    });
});
