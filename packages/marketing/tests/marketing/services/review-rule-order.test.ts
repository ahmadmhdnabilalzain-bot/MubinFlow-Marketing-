import { describe, expect, it } from "vitest";
import { marketingIsoWeek } from "@payroll/engine/marketing";
import {
  CLIENT, DATE, m2aRig, runFor, storeDoc, submission, getDoc,
} from "./m2a-kit";
import { marks } from "./m2a-marks";

type Tool = "review_record" | "artifact_submit"
  | "release_request";
type Said = { ok: boolean; message: string; output?: any };
const ASK = (a: unknown) => a as Said;
const ref = (version: number) => ({ artifact: "client-update", version });

describe("a client update the reviewer does not pass", () => {
  it("is revised by its maker, passed and only then sent", async () => {
    const r = await m2aRig();
    await storeDoc(r, "client-update", 1, "draft");
    const call = async (agent: string, step: string, tool: Tool,
      input: object, version = 1) => {
      const run = await runFor(r, agent, step as never, "client-update",
        version, { key: marketingIsoWeek(DATE)! });
      const a = ASK(await run.host.call(tool, input));
      console.log(`${tool} by ${agent}: ${a.ok ? "done" : a.message}`);
      return a;
    };
    const status = async (v: number) => {
      const g = await getDoc(r, "client-update", v);
      if (!g.ok) throw new Error(g.message);
      console.log(`client-update v${v}: ${g.record.envelope.status}`);
      return g.record.envelope.status;
    };
    await call("quality-reviewer", "review", "review_record",
      { client: CLIENT, ref: ref(1), verdict: "object",
        note: "The figures carry no source." });
    expect(await status(1)).toBe("changes-requested");
    const sent = await call("account-manager", "submit",
      "artifact_submit", submission("client-update", 2, "draft"));
    expect(sent.ok).toBe(true);
    for (const by of ["quality-reviewer", "arabic-editor"]) {
      const a = await call(by, "review", "review_record", { client: CLIENT,
        ref: ref(2), verdict: "agree", scores: marks("client-update") }, 2);
      expect(a.ok).toBe(true);
    }
    expect((await call("account-manager", "show", "release_request",
      { client: CLIENT, action: "send-client-update", summary: "Update",
        ref: ref(2) }, 2)).ok).toBe(true);
    expect(await status(2)).toBe("released");
  });
});
