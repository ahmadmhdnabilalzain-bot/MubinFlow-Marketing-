// One `site_check` film ask through the real film port, in a process of
// its own that may be killed at a write (tools/lib/paid-kill-fs.mjs).
// The studio is a stand-in: each send is counted in `posts`.
import fs from "node:fs";
import path from "node:path";
import { killAt, writes, real } from "../../../tools/lib/paid-kill-fs.mjs";
import { filmPart } from "../src/film-part.ts";

const [work, at, mode] = process.argv.slice(2);
const bytes = (o) => ({ status: 200, headers: {},
  body: new TextEncoder().encode(JSON.stringify(o)) });
const http = async (r) => {
  if (r.method === "POST") {
    real.appendFileSync(path.join(work, "posts"), "x");
    if (mode === "no-answer") throw new Error("socket hang up");
    return bytes({ id: "j1" });
  }
  return bytes({ status: "COMPLETED", output: { ok: true,
    video_b64: "bWFkZQ==", frames_b64: ["YQ=="] } });
};
const port = filmPart({ http, workspace: {}, parts: { on() {},
  notConnected() {} }, vault: { has: () => true, open: async () => "k" },
config: { vendors: { media: { runpod: { on: true, endpointId: "e",
  keySecret: "s" } } } } });
killAt(work, Number(at));
const out = await port.film({ width: 640, height: 640, seconds: 4,
  frames: 4, site: Buffer.from("<p>x</p>"), client: "demo-bakery",
  page: "the home page of the preview" });
if (out.ok) out.stored?.();
real.writeFileSync(path.join(work, "out.json"),
  JSON.stringify({ ok: out.ok, message: out.message ?? "",
    writes: writes() }));
