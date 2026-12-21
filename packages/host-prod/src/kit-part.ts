// The brand kit as a part of the tool host: the package builds the kit
// from a signed identity decision (every check passing, or nothing is
// made), and its files are kept for the client. A refusal gives the
// package's reasons under the code `kit-refused`. Once for a key.
import { createHash } from "node:crypto";
import {
  marketingOk, marketingRefuse, marketingStoreLedger,
  type MarketingBrandKitPart, type MarketingFiles,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { buildKitFull, KitRefused } from "@payroll/marketing-brand-kit";

const sha = (b: Uint8Array | string) => createHash("sha256").update(b)
  .digest("hex");

type Made = { path: string; bytes: number; sha256: string };

export function brandKitPart(store: MarketingStoreOps,
  files: MarketingFiles, now: () => string): MarketingBrandKitPart {
  const ledger = marketingStoreLedger(store, now);
  return { build: async (client, i) => {
    // a key already made answers from its kept list: the full kit is
    // never built a second time just to find that out
    const key = `kit:${i.key}`, shape = sha(JSON.stringify(i.identity));
    const seen = await ledger.get(client, key);
    if (seen?.steps.list) return seen.shape === shape
      ? await replay(files, client, seen.steps)
      : marketingRefuse("kit-refused", "that key was used for another "
        + "identity");
    let kit;
    try { kit = await buildKitFull(i.identity); } catch (e) {
      const issues = (e as { issues?: { path: unknown[]; message: string
      }[] }).issues;
      if (e instanceof KitRefused) return marketingRefuse("kit-refused",
        e.reasons.join("; ").slice(0, 900));
      if (e instanceof Error && e.message.startsWith("identity decision "
        + "refused")) return marketingRefuse("kit-refused",
        e.message.slice(0, 900));
      return issues ? marketingRefuse("kit-refused", `the identity is not `
        + `in its shape: ${issues.slice(0, 6).map((i) => `${i.path.join(
          ".")}: ${i.message}`).join("; ")}`.slice(0, 900))
        : marketingRefuse("failed", "the kit could not be built");
    }
    const c = await ledger.claim(client, key, shape, "kit");
    if (c.entry.shape !== shape) {
      return marketingRefuse("kit-refused", "that key was used for "
        + "another identity");
    }
    // a claim with no kept list is a build a failure cut short: the
    // files are named by their bytes, so the retry may finish it
    if (!c.claimed && c.entry.steps.list) {
      return await replay(files, client, c.entry.steps);
    }
    const made: Made[] = [];
    for (const f of kit.files) {
      const put = await files.put(client, { purpose: "other",
        bytes: new Uint8Array(f.bytes), extension: f.path.split(".")
          .pop()!.slice(0, 8) });
      if (!put.ok) return marketingRefuse("failed", `${f.path}: ${
        put.message}`);
      made.push({ path: f.path, bytes: f.bytes.length,
        sha256: sha(f.bytes) });
    }
    const list = await files.put(client, { purpose: "other", extension:
      "json", bytes: new TextEncoder().encode(JSON.stringify({
        files: made, manifest: kit.manifest, checks: kit.checks
          .map((x) => x.name) })) });
    if (!list.ok) return marketingRefuse("failed", list.message);
    await ledger.put(client, key, { shape: c.entry.shape, op: "kit",
      steps: { list: list.ref } });
    return marketingOk({ files: made, manifest: kit.manifest,
      checks: kit.checks.map((x) => x.name), replayed: false });
  } };
}

async function replay(files: MarketingFiles, client: string,
  steps: Record<string, string>) {
  const ref = steps.list;
  if (!ref) return marketingRefuse("failed", "that key is in use by "
    + "another call; repeat it shortly");
  const r = await files.read(client, ref);
  if (!r.ok) return marketingRefuse("failed", "the kit's list is gone");
  const j = JSON.parse(new TextDecoder().decode(r.bytes)) as {
    files: Made[]; manifest: string; checks: string[] };
  return marketingOk({ ...j, replayed: true });
}
