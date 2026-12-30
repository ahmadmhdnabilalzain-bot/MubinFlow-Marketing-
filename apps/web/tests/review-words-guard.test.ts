// A client's words past the one guard are not refused at the change
// chats' doors; how they are kept is tested where each chat is open.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CLIENT_WORDS_MAX }
  from "@payroll/marketing-client-api/limits";
import { jobAct } from "../src/server/data/mine-job";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const PAST = "warmer ".repeat(CLIENT_WORDS_MAX / 5).trim();

describe("words past the guard in the change chats", () => {
  it.each(["adjustSay", "sceneSay"] as const)(
    "are never refused for their length by %s", async (act) => {
      const f = new FormData();
      f.set("words", PAST);
      const r = await jobAct(w.owner, CLIENT, w.job, act, f);
      expect(r).not.toMatchObject({ code: "too-long" });
    });
});
