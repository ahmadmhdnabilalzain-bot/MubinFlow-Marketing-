import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  marketingMemoryHost, type MarketingClock,
} from "@payroll/marketing/marketing";
import { QUESTIONS } from "@payroll/marketing-viewer-frames";
import type { Http, HttpReply, HttpRequest } from "../src";

export const clock: MarketingClock = {
  now: async () => ({ ok: true, instant: "2026-12-06T09:00:00.000Z" }),
  localDate: async () => ({ ok: true, date: "2026-12-06" }) };

/** A made-up two-second clip with a tone: picture and sound. */
export function clip(sound = true): Uint8Array {
  const out = path.join(mkdtempSync(path.join(tmpdir(), "av-")), "c.mp4");
  const a = sound ? ["-f", "lavfi", "-i", "sine=frequency=440:duration=2"]
    : [];
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "testsrc=size=320x240:rate=12:duration=2", ...a, "-pix_fmt", "yuv420p",
    "-shortest", out]);
  return readFileSync(out);
}

export const ok = (text: string): HttpReply => ({ status: 200,
  headers: {}, text: JSON.stringify({ steps: [{ content: [{ text }] }] }) });
export const raw = (status: number, text = "{}",
  headers: Record<string, string> = {}): HttpReply =>
  ({ status, headers, text });

/** A scripted HTTP seam: replies in order, remembers each request. */
export function scripted(...replies: (HttpReply | ((r: HttpRequest) =>
HttpReply))[]): Http & { seen: HttpRequest[] } {
  const seen: HttpRequest[] = [];
  const f = (async (r: HttpRequest) => {
    seen.push(r);
    const n = replies[Math.min(seen.length - 1, replies.length - 1)]!;
    return typeof n === "function" ? n(r) : n;
  }) as Http & { seen: HttpRequest[] };
  f.seen = seen;
  return f;
}

export const good = (q: string, extra = {}) => ({ question: q,
  result: "answered", problemFound: false, answer: "Looks and sounds fine.",
  confidence: 0.8, from: "00:00", to: "00:01", ...extra });
export const allGood = () => ({ answers: QUESTIONS.map((q) => good(q.id)) });

export async function rig(over: Record<string, unknown> = {}) {
  const host = marketingMemoryHost();
  const { files, secrets } = host.ports;
  const put = await files.put("demo-cafe", { purpose: "media",
    bytes: clip(), extension: "mp4" });
  const key = await secrets.seal("demo-cafe", { purpose: "platform-token",
    value: "test-key-123" });
  if (!put.ok || !key.ok) throw new Error("rig");
  const cfg = { files, secrets, cap: host.capabilities.adapter, clock,
    keyClient: "demo-cafe", keyRef: key.ref, paidTier: true,
    mayLeave: () => true, sleep: async () => undefined, ...over };
  return { cfg, files, file: put.ref };
}
