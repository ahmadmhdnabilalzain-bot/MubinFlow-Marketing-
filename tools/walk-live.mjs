// Live proof of `order_pictures`: the real tool host and the real
// client-onboarding agent (Claude Sonnet, on this machine's sign-in)
// walk a site and file its pictures. `made-up` serves a small app with
// traps on this machine; an address walks that public site.
//   node tools/walk-live.mjs made-up|<https address> <out folder>
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { register } from "tsx/esm/api";
import { openMakeHost, runStep } from "./lib/make-host.mjs";
import { startApp } from
  "../packages/web-capture/tests/fixtures/walk-app.mjs";

register();
const YES = "Yes, cover any names, figures or contact details";

const task = (url) => `Get the pictures of the client's product for its
website order. Open ${url} with order_pictures and decide each move from
the picture you are shown. Visit its main screens (follow its own links,
including any page that the lists offer you), then keep two clean
pictures of different screens with a name and what each shows, and take
one look at the other language if the page offers it. If a screen shows
contact details or figures, the client has already said: "${YES}" (quote
it in clientYes). Do not submit any document. End the walk, then answer
with a short list: what you saw, what you kept and anything odd.`;

async function hostFor(url, dir, local) {
  const client = "cl-walk";
  const intake = path.join(dir, "intake.json");
  fs.writeFileSync(intake, JSON.stringify({ floor: { site:
    { value: url } } }));
  const file = path.join(dir, "order.json");
  const order = { client, languages: ["en", "ar"],
    intake: { file: intake, kind: "chat" } };
  fs.writeFileSync(file, JSON.stringify(order));
  const w = await openMakeHost(file, order);
  const at = new Date().toISOString();
  const chat = await w.store.create(client, "intake-chat", { client,
    order: "o1", service: "website", status: "open", scenario: "upgrade",
    turns: [{ from: "client", text: `${YES}.`, at }], floor: {},
    benchmarks: [], brief: {}, briefVersion: 0, uploads: [], study: null,
    ready: false, startedAt: at });
  if (!chat.ok) throw new Error(chat.message);
  const v = await import("../packages/vision/src/index.ts");
  const flagger = w.m.marketingFlagger({ ...w.host.ports,
    classifier: w.m.marketingScriptedClassifier(() => undefined) });
  const tools = v.withPictures(w.m.marketingToolHost(w.host.ports, flagger,
    local ? { walk: { allowLocal: true, ownHosts: ["127.0.0.1"] } } : {}),
  w.host.ports.files, path.join(dir, "shown"));
  return { ...w, tools };
}

/** The walk folders (pictures and trail) made since `since`. */
function walkFolders(since) {
  return fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("mf-walk-"))
    .map((n) => path.join(os.tmpdir(), n))
    .filter((d) => fs.statSync(d).mtimeMs >= since);
}

async function main(target, out) {
  const local = target === "made-up";
  const app = local ? await startApp() : null;
  const url = app ? app.url : target;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "walk-live-"));
  const since = Date.now();
  const w = await hostFor(url, dir, local);
  const res = await runStep(w, { agent: "client-onboarding", kind: "start",
    name: "loop-intake-chat", artifact: "client-brief", version: 1,
    period: "2026-12-01-30d", todo: task(url), jobNumber: "INT-walk-live",
    service: "website", runsDir: path.join(dir, "runs") },
  { model: "claude-sonnet-5-6", jobsRoot: dir });
  fs.mkdirSync(out, { recursive: true });
  const filed = await w.store.list(w.client, "web-material");
  const kept = filed.ok ? filed.records.map((x) => x.record) : [];
  for (const k of kept) {
    const b = await w.host.ports.files.read(w.client, k.ref);
    if (b.ok) fs.writeFileSync(path.join(out, `${k.name}.png`), b.bytes);
  }
  const calls = res.events.filter((e) => e.kind === "tool")
    .map((e) => ({ name: e.name, accepted: e.accepted, input: e.input }));
  for (const d of walkFolders(since)) {
    fs.cpSync(d, path.join(out, path.basename(d)), { recursive: true });
  }
  fs.writeFileSync(path.join(out, "run.json"), `${JSON.stringify({
    url: local ? "made-up app on this machine" : url, ok: res.ok,
    why: res.why ?? null, model: res.model ?? null, costUsd: res.costUsd,
    kept, calls, answer: res.text, serverHits: app?.hits ?? null }, null,
  1)}\n`);
  console.log(res.ok ? "ran" : `failed: ${res.why}`, kept.length, "kept",
    res.costUsd);
  await w.close();
  await app?.close();
}

await main(process.argv[2], process.argv[3]);
