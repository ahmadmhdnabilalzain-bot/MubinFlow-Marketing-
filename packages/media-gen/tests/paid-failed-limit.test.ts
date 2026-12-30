// A seller that always fails never gets a third send for one piece:
// five runs, no release, on the real queued road. A failure it names
// is tried twice; an unclear answer once, and not bought again.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { planFalOp, runFalOp } from "../src";
import { CLIENT, json, scripted } from "./kit";

const FAL = "https://queue.fal.run";
beforeAll(() => injectGate(openGate()));

/** Takes every send, then answers for the result with an error, as fal
 * names a failed job. */
const failing = (code: number) => scripted(
  (q) => q.method === "POST" ? json(200, { status: "IN_QUEUE",
    request_id: "r-1", status_url: `${FAL}/requests/r-1/status`,
    response_url: `${FAL}/requests/r-1`,
    cancel_url: `${FAL}/requests/r-1/cancel` }) : undefined,
  (q) => q.url.endsWith("/status")
    ? json(200, { status: "COMPLETED" }) : undefined,
  (q) => q.url === `${FAL}/requests/r-1`
    ? json(code, { detail: "the model failed" }) : undefined);

const CK = { check: { notes: [], sections: [] } } as never;
const ASKS = {
  picture: ["nano_banana_3", "generate", { prompt: "a loaf" }],
  film: ["happy_wan", "text-to-video", { prompt: "a loaf turns" }],
  person: ["nano_banana_3", "generate", { prompt: "a baker, smiling" }],
} as const;

describe("a seller that always fails", () => {
  for (const [name, [model, fn, input]] of Object.entries(ASKS)) {
    for (const named of ["piece", "work"] as const) {
      it.each([[422, 2], [500, 1]])(
        `${name}, named by its ${named}, result %i: %i sends`,
        async (code, most) => {
          const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "pf-"));
          const seller = failing(code);
          const said: string[] = [];
          for (let run = 0; run < 5; run += 1) {
            const got = await runFalOp({ client: CLIENT, key: "a:b",
              http: seller.http, jobs, timeoutMs: 100,
              sleep: async () => {}, planId: "p", ceilings: {},
              references: [], filmDelivery: "inline",
              [named]: `${name}-1` } as never,
            planFalOp(model, fn, input as never, CK) as never);
            said.push(got.ok ? "ok" : got.message);
          }
          const sends = seller.seen.filter((r) => r.method === "POST");
          expect(said).not.toContain("ok");
          expect(sends.length, said.join("\n")).toBe(most);
        });
    }
  }
});
