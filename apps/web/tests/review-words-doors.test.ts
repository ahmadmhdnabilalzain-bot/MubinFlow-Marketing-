// Cold review of the joined limit work (LEDGER 4za): the browser no
// longer caps these fields and a server action takes a large body, so
// each door refuses past the one limit, plainly, and keeps nothing.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CLIENT_WORDS_MAX, WORDS_MAX }
  from "@payroll/marketing-client-api/limits";
import { helpRaise } from "../src/server/data/help";
import { sayConcepts } from "../src/server/data/mine-concept-chat";
import { giveAccess } from "../src/server/data/mine-launch";
import { fileSupport } from "../src/server/data/support";
import { CLIENT, jobWorld } from "./job-world";

const ACCOUNT = "0123456789abcdef0123456789abcdef";
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const past = (max: number) => "a".repeat(max + 1);
const TOO_LONG = { ok: false, code: "too-long" };

describe("a client's words past the limit", () => {
  it("are refused by the support form", async () => {
    const r = await fileSupport(w.owner, CLIENT, { topic: "other",
      message: past(WORDS_MAX.support), lang: "en" });
    expect(r).toMatchObject(TOO_LONG);
    const kept = await w.kit.ports.store.list(CLIENT, "support-entry");
    expect(kept.ok ? kept.records : null).toHaveLength(0);
  });
  it("are refused by the help widget", async () => {
    const f = new FormData();
    f.set("kind", "stuck");
    f.set("page", "/client");
    f.set("words", past(WORDS_MAX.support));
    expect(await helpRaise(w.owner, CLIENT, f)).toMatchObject(TOO_LONG);
  });
  it("are refused by the concept chat", async () => {
    const r = await sayConcepts(w.owner, CLIENT, w.orderId,
      past(CLIENT_WORDS_MAX));
    expect(r).toMatchObject(TOO_LONG);
  });
  it("as a host token are never sealed", async () => {
    const r = await giveAccess(w.owner, CLIENT, w.job,
      { accountId: ACCOUNT, token: past(CLIENT_WORDS_MAX) },
      async () => { throw new Error("the host must not be asked"); });
    expect(r).toEqual({ ok: false, code: "token-missing" });
  });
});
