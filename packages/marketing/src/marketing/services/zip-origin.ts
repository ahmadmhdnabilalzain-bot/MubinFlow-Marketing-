// The address of a site that is handed over (LEDGER 4tc, 4lc). A build
// made while the client's domain was "not yet" holds the page only: the
// files that need an absolute address (robots, sitemap, llms, canonical,
// schema, the share picture) are written at handover. So the handover
// waits until the client names the domain, and says so in words, once,
// in English and Arabic (the gated store, group `handover`).
import { marketingClientLine } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingJobEnv } from "./job";

/** The message the client reads while the domain is not known. */
export const marketingOriginNeededText = () =>
  marketingClientLine("handover.originNeeded");

/** The domain the client named on the job, or a refusal that queues the
 * client's message (once) saying the handover waits for it. */
export async function marketingZipOrigin(env: MarketingJobEnv,
  client: string, job: string):
  Promise<MarketingAnswer<{ domain: string }, string>> {
  const h = await env.store.get(client, "job-hosting", job);
  if (h.ok && h.record.domain) return marketingOk({ domain: h.record.domain });
  const text = marketingOriginNeededText();
  // written once: a second refusal finds it and queues nothing
  await env.store.create(client, "client-message", { id: `${job}/`
    + "origin-needed", client, jobNumber: job, direction: "out",
  state: "queued", reason: "origin-needed", text, at: env.now() });
  return marketingRefuse("origin-unknown", `the site's address is not known `
    + `yet, so it is not handed over: ${text.en}`);
}
