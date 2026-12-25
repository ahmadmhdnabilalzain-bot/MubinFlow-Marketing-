// Every answer the client signed reaches the agents who make the work,
// in the client's own words: a different odd word in every field, the
// real road to the signed brief, and each word looked for in what the
// social, ads and search makers are given.
import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { approveWaiting, orderedBy } from "./signed-client";
import { answersOf, odd, signedChat, walkBrief } from "./signed-intake";
import type { World } from "./world";
import { marketingSignedFor } from
  "../../packages/marketing/src/marketing/services/intake-signed";
import { adsMaker } from "../../packages/host-prod/src/ads-maker";
import { adsFormStore } from "../../packages/host-prod/src/ads-form";
import { profileDoors } from "../../packages/host-prod/src/client-profile";
import { searchDoors } from "../../packages/host-prod/src/search-doors";
import {
  briefOfBook, orderAnswersBlock,
} from "../../packages/host-prod/src/social-ports";

/** What the model at each service's maker is handed. */
const MAKERS = {
  "organic-social": async (w: World, client: string, order: string) =>
    JSON.stringify(await briefOfBook(w.h)(client, order)),
  "paid-social": async (w: World, client: string, order: string) => {
    let task = "";
    const forms = adsFormStore(w.h.db, w.h.time.iso);
    await adsMaker({ brief: briefOfBook(w.h),
      form: (o) => forms.read(o),
      ask: async (a) => { task = a.task; throw new Error("read"); } })(
      client, order, { platforms: [{ platform: "meta" }] } as never)
      .catch(() => undefined);
    return task;
  },
  "search-optimisation": async (w: World, client: string,
    order: string) => {
    let task = "";
    await searchDoors({ out: mkdtempSync(path.join(os.tmpdir(), "sa-")),
      profile: (c) => profileDoors(w.h).block(c),
      answers: orderAnswersBlock(w.h),
      ask: async (a) => { task = a.task; return "read"; } }).report!({
      client, id: order, site: "https://bakery.example", done: [],
      languages: ["en"] } as never);
    return task;
  },
};

describe("every signed answer reaches the maker", () => {
  it.each(Object.keys(MAKERS) as (keyof typeof MAKERS)[])("%s",
    async (service) => {
      const { w, client, order } = await orderedBy(service);
      const walked = await walkBrief(w, client);
      expect(walked.problems).toEqual([]);
      // what was filled on the start form comes with the chat's answers
      if (service !== "search-optimisation") {
        const [read] = [...walked.seen.values()] as any[];
        expect(read.signed.startForm).toBeTruthy();
      }
      expect(await approveWaiting(w, client)).toBe(1);
      const given = (await MAKERS[service](w, client, order)).toLowerCase();
      // `site` is answered "none": it carries no word to look for
      const lost = answersOf(service).filter((a) => a.field !== "site"
        && !given.includes(odd(a.field))).map((a) => a.field);
      expect(lost).toEqual([]);
      await w.h.close();
    }, 120_000);
});

describe("another's signed intake is never read", () => {
  it("refuses another order's and another client's file", async () => {
    const { w, client, order } = await orderedBy("organic-social");
    const two = await w.s.flow.choose(client, "standard",
      { start: "2026-12-20", days: 45 }, "search-optimisation");
    if (!two.ok) throw new Error(two.message);
    await signedChat(w, client, two.order.id, "search-optimisation");
    const store = w.h.ports.store;
    const chats = await store.list(client, "intake-chat");
    const jobs = await store.list(client, "job", (j) => j.order === order);
    if (!chats.ok || !jobs.ok) throw new Error("unread");
    const of = (o: string) => chats.records.find((r) =>
      r.record.order === o)!;
    const job = jobs.records[0]!.record.number;
    const read = () => marketingSignedFor(w.h.ports, client, job);
    expect((await read())?.order).toBe(order);
    const mine = of(order), other = of(two.order.id);
    const point = async (ref: string) => {
      const now = await store.get(client, "intake-chat",
        `${client}/organic-social`);
      if (!now.ok) throw new Error(now.message);
      const put = await store.replace(client, "intake-chat",
        { ...now.record, signedRef: ref }, now.version);
      if (!put.ok) throw new Error(put.message);
    };
    await point(other.record.signedRef!);
    expect(await read()).toBeNull();
    const signed = await w.h.ports.files.read(client,
      mine.record.signedRef!);
    if (!signed.ok) throw new Error(signed.message);
    const theirs = { ...JSON.parse(new TextDecoder().decode(signed.bytes)),
      client: "C-9999" };
    const put = await w.h.ports.files.put(client, { purpose: "evidence",
      extension: "json",
      bytes: new TextEncoder().encode(JSON.stringify(theirs)) });
    if (!put.ok) throw new Error(put.message);
    await point(put.ref);
    expect(await read()).toBeNull();
    await w.h.close();
  }, 120_000);
});
