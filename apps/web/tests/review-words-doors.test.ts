// Cold review of the joined limit work (LEDGER 4za): the browser no
// longer caps these fields and a server action takes a large body, so
// each door refuses past the one limit, plainly, and keeps nothing.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CLIENT_WORDS_MAX }
  from "@payroll/marketing-client-api/limits";
import { helpRaise } from "../src/server/data/help";
import { sayConcepts } from "../src/server/data/mine-concept-chat";
import { fileSupport } from "../src/server/data/support";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const PAST = "a".repeat(CLIENT_WORDS_MAX + 1);
const TOO_LONG = { ok: false, code: "too-long" };

describe("a client's words past the limit", () => {
  it("are refused by the support form", async () => {
    const r = await fileSupport(w.owner, CLIENT, { topic: "other",
      message: PAST, lang: "en" });
    expect(r).toMatchObject(TOO_LONG);
    const kept = await w.kit.ports.store.list(CLIENT, "support-entry");
    expect(kept.ok ? kept.records : null).toHaveLength(0);
  });
  it("are refused by the help widget", async () => {
    const f = new FormData();
    f.set("kind", "stuck");
    f.set("page", "/client");
    f.set("words", PAST);
    expect(await helpRaise(w.owner, CLIENT, f)).toMatchObject(TOO_LONG);
  });
  it("are taken by the concept chat, never refused", async () => {
    const r = await sayConcepts(w.owner, CLIENT, w.orderId, PAST);
    expect(r).not.toMatchObject({ code: "too-long" });
  });
});
