// `piece_post`: an approved piece to a scheduled post (round 69, C3).
// The host finds the piece in the stored plan, the made file in the
// store, and the client's stored approval of that exact file; the
// input names only the piece, the network and the slot. Every refusal
// comes with its reason and nothing reaches a network first.
import {
  marketingChainKey, type MarketingPiecePostInput,
} from "@payroll/contract";
import type { PieceSpecView, PieceView } from "./chain-types";
import { createHash } from "node:crypto";
import { marketingOk } from "../ports";
import { chainDoor, CHAIN_NOTICE } from "./toolhost-chain";
import { marketingAuditMove } from "./toolhost-moves";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Input = MarketingPiecePostInput;
const sha = (b: Uint8Array) => createHash("sha256").update(b)
  .digest("hex");

async function bytesOf(env: MarketingToolEnv, f: { ref: string;
  sha256: string }): Promise<Uint8Array | string> {
  const r = await env.ports.files.read(env.run.client, f.ref);
  if (!r.ok) return `the file ${f.ref} cannot be read`;
  return sha(r.bytes) === f.sha256 ? r.bytes : `file-changed: ${f.ref} `
    + "is not the file that was made";
}

/** `piece_post`. */
export async function marketingToolPiecePost(env: MarketingToolEnv,
  i: Input): Promise<MarketingToolAnswer> {
  const early = chainDoor(env, "piece_post", i.client);
  if (early) return early;
  const { ports, run } = env;
  const rec = await ports.store.get(run.client, "chain-record",
    marketingChainKey({ client: run.client, month: i.month }));
  const specs = rec.ok ? (rec.record.record as { plan?: { specs?:
    PieceSpecView[] } }).plan?.specs ?? [] : [];
  const spec = specs.find((s) => s.id === i.piece);
  if (!spec) {
    return marketingToolNo("bad-input", "the stored plan has no such piece");
  }
  const jobs = await ports.store.list(run.client, "piece-job", (j) =>
    j.month === i.month && j.piece === i.piece && j.state === "done");
  const job = jobs.ok ? jobs.records[0]?.record : undefined;
  if (!job || job.files.length === 0) {
    return marketingToolNo("not-ready", "the piece has no finished file: "
      + "make it with piece_make first");
  }
  const post = env.opts.chain?.post;
  if (!post) return marketingToolNo("not-connected", "posting is not "
    + `switched on: ${env.opts.chain?.off?.post ?? "no network is "
      + "connected"}`, "unavailable");
  const file = await bytesOf(env, job.files[0]!);
  const cover = job.cover ? await bytesOf(env, job.cover) : null;
  if (typeof file === "string" || typeof cover === "string") {
    return marketingToolNo("action-refused", String(
      typeof file === "string" ? file : cover));
  }
  return schedule(env, i, { client: run.client, month: i.month,
    network: i.network, spec, file, cover, brandTags: i.brandTags }, post);
}

async function schedule(env: MarketingToolEnv, i: Input, piece: PieceView,
  post: NonNullable<NonNullable<MarketingToolEnv["opts"]["chain"]>["post"]>):
  Promise<MarketingToolAnswer> {
  const { ports, run } = env;
  const a = await ports.store.get(run.client, "piece-approval",
    `${i.month}/${i.piece}`);
  const approval = a.ok ? { client: run.client, month: i.month,
    pieceId: i.piece, fingerprint: a.record.fingerprint,
    ...(a.record.coverFingerprint ? { coverFingerprint:
      a.record.coverFingerprint } : {}),
    by: a.record.by, at: a.record.at } : undefined;
  const r = await post(piece, approval, i.slot);
  if (!r.ok) {
    return marketingToolNo("action-refused", `${r.code}: ${r.reason}`);
  }
  const m = await marketingAuditMove(ports, run.client, run.agent,
    ["post", i.month, i.piece]);
  if (!m.ok) return marketingToolNo("store-failed", m.message);
  return marketingOk({ output: { asData: true, notice: CHAIN_NOTICE,
    scheduled: true, piece: i.piece, network: r.entry.network,
    planned: r.entry.planned, scheduledId: r.entry.scheduledId,
    approvedBy: r.entry.approvedBy } });
}
