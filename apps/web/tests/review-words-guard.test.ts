// Cold review of the joined limit work (LEDGER 4za): a client's words
// in the change chats pass one abuse guard. Past it the client is told,
// and nothing is recorded or sent to a model.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CLIENT_WORDS_MAX }
  from "@payroll/marketing-client-api/limits";
import { jobAct } from "../src/server/data/mine-job";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("the guard on a client's words in the change chats", () => {
  it.each(["adjustSay", "sceneSay"] as const)(
    "refuses a message past it through %s, never cutting it",
    async (act) => {
      const f = new FormData();
      f.set("words", "a".repeat(CLIENT_WORDS_MAX + 1));
      const r = await jobAct(w.owner, CLIENT, w.job, act, f);
      expect(r).toMatchObject({ ok: false, code: "too-long" });
    });
});
