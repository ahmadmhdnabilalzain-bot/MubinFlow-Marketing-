import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { marketingServiceOf } from "@payroll/engine/marketing";
import { marketingReadView } from "../../../src/marketing";
import {
  marketingStepsOf, marketingTriggers,
} from "../../../src/marketing/services/orchestrator-steps";
import {
  CLIENT, PERIOD, m2aRig, runFor, storeDoc,
} from "./m2a-kit";
import { marks } from "./m2a-marks";

const ED = "arabic-editor";
const rows = MARKETING_ARTIFACTS.filter((a) => a.inProduct
  && a.signOff !== null && a.producer !== ED
  && a.reviewers.includes(ED as never));

/** Puts an Arabic word at the end of the nth text of the body. */
function withArabic(n: number) {
  return (body: unknown): unknown => {
    let i = 0;
    const walk = (v: any): any => {
      if (typeof v === "string") return i++ === n ? `${v} عربي` : v;
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === "object") {
        return Object.fromEntries(Object.entries(v)
          .map(([k, x]) => [k, walk(x)]));
      }
      return v;
    };
    return walk(body);
  };
}

/** Stores the document with Arabic in the first text that its schema
 * lets carry it. */
async function putArabic(r: Awaited<ReturnType<typeof m2aRig>>, id: string) {
  for (let n = 0; n < 200; n += 1) {
    try {
      await storeDoc(r, id, V, "in-review", { reviews: [] }, CLIENT, false,
        withArabic(n));
      return;
    } catch { /* this text is not free: try the next */ }
  }
  throw new Error(`no text of ${id} takes Arabic`);
}

const V = 2;
const ok = (a: unknown) => (a as { ok: boolean }).ok;
const code = (a: unknown) => String((a as { message?: string }).message)
  .split(":")[0];

describe("the Arabic editor, on a listed document that carries Arabic", () => {
  it.each(rows.map((a) => [a.id]))("%s", async (id) => {
    const r = await m2aRig();
    await putArabic(r, id);
    const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
      PERIOD);
    if (!v.ok) throw new Error(v.message);
    const trig = await marketingTriggers(r.ports.store, v.view);
    const s = marketingStepsOf(v.view, trig);
    const mine = s.ok ? s.steps.filter((x) => x.kind === "review"
      && x.by === ED && x.artifact === id) : [];
    // A service the demo client has no part in is offered no step here;
    // the engine's own test covers every row with its service in scope.
    const svc = marketingServiceOf(id as never);
    expect(mine.length).toBe(v.view.scope.includes(svc!) ? 1 : 0);
    const { host } = await runFor(r, ED, "review", id, V);
    const read = await host.call("artifact_read", { client: CLIENT,
      artifact: id, version: V });
    expect(ok(read)).toBe(true);
    const rev = await host.call("review_record", { client: CLIENT,
      ref: { artifact: id, version: V }, verdict: "agree",
      scores: marks(id) });
    expect(ok(rev)).toBe(true);
  }, 60_000);
  it("a listed document with Arabic cannot be signed off unreviewed",
    async () => {
      const r = await m2aRig();
      await putArabic(r, "copy-deliverable");
      const row = MARKETING_ARTIFACTS.find((a) => a.id
        === "copy-deliverable")!;
      const sg = await runFor(r, row.signOff!, "sign-off",
        "copy-deliverable", V);
      const out = await sg.host.call("signoff_decide", { client: CLIENT,
        ref: { artifact: "copy-deliverable", version: V }, kind: "sign-off",
        decision: "pass", openItems: [] });
      expect(String((out as { message?: string }).message))
        .toMatch(/^arabic-review-missing/);
    }, 60_000);
  it("cannot read a document outside its review task", async () => {
    const r = await m2aRig();
    const other = MARKETING_ARTIFACTS.filter((a) => a.inProduct
      && a.signOff !== null && a.producer !== ED
      && !a.reviewers.includes(ED as never)
      && a.consumers !== "all"
      && !a.consumers.includes(ED as never));
    for (const a of other.slice(0, 8)) {
      await putArabic(r, a.id);
    }
    const one = other[0]!;
    const two = other[1]!;
    // no task at all on the document
    const none = await runFor(r, ED, "review", two.id, V);
    const a = await none.host.call("artifact_read", { client: CLIENT,
      artifact: one.id, version: V });
    expect(code(a)).toBe("not-your-document");
    // a task of another kind on the document itself
    const start = await runFor(r, ED, "start", one.id, V);
    const b = await start.host.call("artifact_read", { client: CLIENT,
      artifact: one.id, version: V });
    expect(code(b)).toBe("not-your-document");
    // a task on the document, but another version
    const task = await runFor(r, ED, "review", one.id, V + 1);
    const c = await task.host.call("artifact_read", { client: CLIENT,
      artifact: one.id, version: V });
    expect(code(c)).toBe("not-your-document");
  }, 60_000);
});
