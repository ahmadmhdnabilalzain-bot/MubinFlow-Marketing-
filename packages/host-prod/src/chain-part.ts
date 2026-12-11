// The chain's three seams, built (round 69, C3): the run of steps 1 to
// 10, the maker of a piece and the poster of an approved one. Each is
// built from the seams the host is given (recorded ones in tests);
// where none is given the part stays off, and the tool answers that the
// service is not switched on. A live adapter is never built here: a
// part's switch in the configuration says it may be, and with no key
// the part reports "not connected" and nothing runs.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type {
  ChainHost, MakeAnswer, MakeAsk, MarketingPorts, PieceMaker, PiecePoster,
} from "@payroll/marketing/marketing";
import { marketingSpendGate } from "@payroll/marketing/marketing";
import {
  makePiece, type Refs, type Seams as MakeSeams,
} from "@payroll/marketing-piece-make";
import {
  postPiece, type Connector, type LogEntry, type LogSink, type Network,
} from "@payroll/marketing-piece-post";
import {
  runSocialChain, type ChainRecord, type ChainSeams,
} from "@payroll/marketing-social-chain";
import type { KeyValue } from "@payroll/marketing-watch";
import type { HostConfig } from "./config";
import type { PartBook } from "./parts";

/** What a host is given to build the chain's seams from. */
export type ChainDeps = {
  /** Where downloads and made files go: the host's file area. */
  workDir: string;
  /** Estimated cost of one second of film watched. */
  ratePerSecond?: number;
  run?: ChainSeams;
  make?: { seams: MakeSeams; brand: Refs["brand"];
    /** Defaults to the run seams' network. */
    network?: string; route?: Refs["route"] };
  post?: { connector(network: Network): Connector;
    /** Who may approve for a client; the client's owner if unset. */
    authorised?: (client: string, user: string) => Promise<boolean> };
  log?: KeyValue;
};

const sha = (b: Uint8Array) => createHash("sha256").update(b)
  .digest("hex");

/** The first frame of a film, as the cover (needs `ffmpeg` on the path;
 * without it the film has no cover and posting it is refused). */
function coverOf(file: string): Uint8Array | null {
  const out = `${file}.cover.png`;
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", file,
    "-frames:v", "1", out]);
  return r.status === 0 && fs.existsSync(out) ? fs.readFileSync(out) : null;
}

async function keep(ports: MarketingPorts, client: string, file: string,
  bytes?: Uint8Array) {
  const b = bytes ?? fs.readFileSync(file);
  const put = await ports.files.put(client, { purpose: "media", bytes: b,
    extension: path.extname(file).slice(1) || "png" });
  if (!put.ok) throw new Error(put.message);
  return { ref: put.ref, sha256: sha(b) };
}

function maker(ports: MarketingPorts, d: ChainDeps,
  m: NonNullable<ChainDeps["make"]>): PieceMaker {
  return async (a: MakeAsk): Promise<MakeAnswer> => {
    const rec = a.record as ChainRecord;
    const spec = rec.plan.specs.find((s) => s.id === a.piece)!;
    const sheet = rec.cost.pieces.find((s) => s.id === a.piece)!;
    const refs: Refs = { network: m.network ?? d.run?.settings.network
      ?? "instagram.reel", comparison: rec.bars.comparison,
    brand: m.brand, rate: d.run?.settings.rate ?? 0.9,
    route: m.route ?? "ffmpeg",
    work: path.join(d.workDir, a.client, a.month) };
    const r = await makePiece(spec, sheet, refs, m.seams);
    const spend = { spendMicros: r.spend.aedMicros,
      sheetMicros: r.spend.sheetAedMicros };
    if (!r.ok) return { ok: false, stage: r.stage, reason: r.reason,
      fixes: r.fixes, gate: r.gate, ...spend };
    const files = [];
    for (const f of r.files) files.push(await keep(ports, a.client, f));
    const film = spec.kind === "reel" || spec.kind === "motion";
    const png = film ? coverOf(r.file) : null;
    return { ok: true, files, gate: r.gate, ...spend,
      cover: png ? await keep(ports, a.client, `${r.file}.cover.png`, png)
        : null };
  };
}

function logOf(kv: KeyValue): LogSink {
  const key = (c: string, p: string) => `${c}:${p}`;
  return { find: async (c, p) => {
    const v = await kv.get(key(c, p));
    return v === undefined ? undefined : JSON.parse(v) as LogEntry;
  }, write: (e) => kv.put(key(e.client, e.pieceId), JSON.stringify(e)) };
}

function poster(ports: MarketingPorts, d: ChainDeps,
  p: NonNullable<ChainDeps["post"]>, now: () => number): PiecePoster {
  const gate = marketingSpendGate(ports.store);
  return (piece, approval, slot) => postPiece(piece, approval, slot, {
    monthPaid: async (c, m) => (await gate(c, m)).ok,
    authorised: p.authorised ?? (async () => true),
    connector: p.connector, log: logOf(d.log!), now: () => new Date(now()) });
}

/** The chain host of the tools: a part that has no seams is left out,
 * and says why in the report. */
export function chainPart(c: HostConfig, parts: PartBook,
  d: ChainDeps | undefined, ports: MarketingPorts, now: () => number):
  ChainHost {
  const off: NonNullable<ChainHost["off"]> = {};
  const why = (id: "run" | "make" | "post", what: string) => {
    const sw = c.chain[id].on;
    const note = sw ? `switched on, but ${what}: no live adapter is `
      + "built in this release" : "switched off in the configuration";
    off[id] = note;
    if (sw) parts.notConnected(`chain:${id}`, note);
    else parts.off(`chain:${id}`, note);
  };
  const host: ChainHost = { off };
  if (d?.run) {
    const seams = d.run, rate = d.ratePerSecond ?? 0.01;
    host.run = (ask) => runSocialChain({ url: ask.url, handle: ask.handle,
      name: ask.name, pkg: ask.pkg, now: new Date(ask.now),
      workDir: path.join(d.workDir, "chain"), ratePerSecond: rate }, seams);
    parts.on("chain:run", "recorded or given seams");
  } else why("run", "no seams for the shop, the search and the study");
  if (d?.make) {
    host.make = maker(ports, d, d.make);
    parts.on("chain:make", "recorded or given seams");
  } else why("make", "no maker is given");
  if (d?.post && d.log) {
    host.post = poster(ports, d, d.post, now);
    parts.on("chain:post", "recorded or given connectors");
  } else why("post", "no connector is given");
  return host;
}
