import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import {
  progressOf, studyProgress,
} from "../src";
import { world } from "./kit";

type W = ReturnType<typeof world>;

async function newClient(w: W, name = "Rimal Cafe") {
  const s = await w.flow.start("o@example.test");
  if (!s.ok) throw new Error();
  await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
  const c = await w.flow.complete({
    mobile: "0500000001",
    email: "o@example.test", proof: s.proof,
    business: name, terms: w.texts.terms.version,
    privacy: w.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  return c.client;
}

const expand = (v: unknown): unknown => Array.isArray(v) ? v.map(expand)
  : v && typeof v === "object"
    ? ("$lines" in v ? (v as { $lines: string[] }).$lines.join(" ")
      : Object.fromEntries(Object.entries(v).map(([k, x]) =>
        [k, expand(x)])))
    : v;

/** Stores the contract's agency recommendation for a client, with what
 * it cites. */
async function giveRecommendation(w: W, client: string) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const f = expand(JSON.parse(readFileSync(path.join(here, "..", "..",
    "contract", "tests", "fixtures", "marketing",
    "agency-recommendation.json"), "utf8"))) as
    { envelope: object; body: object };
  const env = f.envelope as { builtFrom?: { artifact: string }[] };
  env.builtFrom = (env.builtFrom ?? []).filter((x) =>
    x.artifact !== "client-brief");
  const r = await createCited(w.host.ports.store, client, { client,
    envelope: { ...f.envelope, client }, body: f.body } as never);
  if (!r.ok) throw new Error(r.message);
}

describe("the study's progress", () => {
  it("counts the brief, seven assessments and the recommendation",
    () => {
      const p = progressOf([
        { artifact: "client-brief", status: "signed-off" },
        { artifact: "assessment-social", status: "draft" },
        { artifact: "assessment-copy", status: "released" }]);
      // 9: the brief, these seven and the recommendation; the
      // conversion and lifecycle assessments left with their services
      expect(p.assessments.map((a) => a.discipline).sort()).toEqual([
        "arabic", "copy", "design", "paid", "search", "social",
        "website"]);
      expect(p.of).toBe(9);
      expect(p.done).toBe(2);
      expect(p.brief).toBe("done");
      expect(p.recommendation).toBe("waiting");
      expect(p.assessments.find((a) => a.discipline === "social")!.state)
        .toBe("in-progress");
    });
  it("reads it from the Store", async () => {
    const w = world();
    const client = await newClient(w);
    expect((await studyProgress(w.host.ports.store, client)).done).toBe(0);
    await giveRecommendation(w, client);
    const p = await studyProgress(w.host.ports.store, client);
    expect(p.recommendation).toBe("done");
  });
});
