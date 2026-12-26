// Seeds a website job's build round and its pre-launch check, from the
// contract's own fixtures, so the page has something to show.
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import type { HostKit } from "../src/server/kit";
import { CLIENT } from "./job-world";

export async function seedBuild(kit: HostKit, job: string,
  opts: { url?: string; status?: string; verdict?: string;
  qaOnly?: boolean } = {}) {
  for (const [a, v] of [["website-build", 40], ["qa-report",
    opts.qaOnly ? 42 : 41]] as const) {
    if (opts.qaOnly && a === "website-build") continue;
    const f = loadFixture(a);
    const { release: _r, signOff, ...base } = f["envelope"] as {
      release?: unknown; signOff?: unknown };
    const draft = a === "qa-report" && opts.status === "draft";
    const body = structuredClone(f["body"]);
    const url = opts.url;
    if (a === "website-build" && url) body.round.stagingUrl = url;
    if (a === "qa-report" && opts.verdict) {
      body.result.verdict = opts.verdict;
    }
    const r = await createCited(kit.ports.store, CLIENT, { client:
      CLIENT, jobNumber: job, envelope: { ...base, client: CLIENT,
        version: v, status: draft ? "draft" : "signed-off",
        ...(draft ? {} : { signOff }) },
      ...(a === "qa-report" ? { key: opts.qaOnly ? "final" : "launch",
        period: new Date().toISOString().slice(0, 10) + "-1d" } : {}),
      body } as never);
    if (!r.ok) throw new Error(`${a}: ${r.message}`);
  }
}
