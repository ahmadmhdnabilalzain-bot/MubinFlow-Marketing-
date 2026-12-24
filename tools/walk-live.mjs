// Live proof of `order_pictures`: the real tool host and the real
// client-onboarding agent (Claude Sonnet, on this machine's sign-in)
// walk a site and file its pictures. `made-up` serves a small app with
// traps on this machine; an address walks that public site.
//   node tools/walk-live.mjs made-up|<address>|<film.mp4> <out>
// With a film it is the client's screen recording: the agent files stills.
// An app store address is the listing of the client's app: its pictures.
import { execFileSync } from "node:child_process";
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

const stills = (file) => `The client sent a screen recording of their
product: ${file}. Get pictures for their website order from it with
order_pictures: \`sheet\` shows numbered stills; \`still\` with n alone
shows one full size; with name and shows it files it. Look before you
file. File two clear stills of different screens. The client has already
said: "${YES}" (quote it in clientYes when a still shows contact details
or figures). Answer with a short list: what you filed and anything odd.`;

const store = (url) => `The client's app is listed at ${url}. They have
said yes to using its pictures: "${YES}" (quote it in clientYes). File
the store page's pictures for their website order with order_pictures
(do: store), then look at what was filed (do: look) and answer with a
short list: what each shows, which are unreadable or show names or
figures, and anything odd.`;

const isStore = (url) => /^https:\/\/(apps\.apple|play\.google)\.com\//
  .test(url);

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
    turns: [{ from: "client", at, text: isStore(url)
      ? `${YES}. Our app is ${url}` : `${YES}.` }], floor: {},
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

/** A small copy of a stored picture, for the proof folder. */
async function small(w, ref, out, width) {
  const b = await w.host.ports.files.read(w.client, ref);
  if (!b.ok) throw new Error(b.message);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", "pipe:0", "-vf",
    `scale=${width}:-2`, "-frames:v", "1", "-update", "1", out],
  { input: Buffer.from(b.bytes) });
}

/** The filed pictures and the stored trail, small, into `out`. */
async function save(w, out) {
  const rows = async (c) => {
    const l = await w.store.list(w.client, c);
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  const kept = await rows("web-material");
  for (const k of kept) {
    await small(w, k.ref, path.join(out, `${k.name}.jpg`), 720);
  }
  const trail = [];
  for (const [n, s] of (await rows("web-walk-step")).entries()) {
    const picture = s.ref ? `step-${n + 1}.jpg` : null;
    if (picture) await small(w, s.ref, path.join(out, picture), 360);
    trail.push({ n: n + 1, move: s.move, what: s.what, why: s.why,
      status: s.status, note: s.note, url: s.url, picture });
  }
  fs.writeFileSync(path.join(out, "trail.jsonl"),
    trail.map((t) => `${JSON.stringify(t)}\n`).join(""));
  return kept;
}

async function main(target, out) {
  const film = target.endsWith(".mp4");
  const local = target === "made-up";
  const app = local ? await startApp() : null;
  const url = app ? app.url : target;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "walk-live-"));
  const w = await hostFor(film ? "https://client.example" : url, dir, local);
  let todo = isStore(url) ? store(url) : task(url);
  if (film) {
    const put = await w.host.ports.files.put(w.client, { purpose: "other",
      bytes: new Uint8Array(fs.readFileSync(target)), extension: "mp4" });
    if (!put.ok) throw new Error(put.message);
    todo = stills(put.ref);
  }
  const res = await runStep(w, { agent: "client-onboarding", kind: "start",
    name: "loop-intake-chat", artifact: "client-brief", version: 1,
    period: "2026-12-01-30d", todo, jobNumber: "INT-walk-live",
    service: "website", runsDir: path.join(dir, "runs") },
  { model: "claude-sonnet-5-6", jobsRoot: dir });
  fs.mkdirSync(out, { recursive: true });
  const kept = await save(w, out);
  const calls = res.events.filter((e) => e.kind === "tool")
    .map((e) => ({ name: e.name, accepted: e.accepted, input: e.input }));
  fs.writeFileSync(path.join(out, "run.json"), `${JSON.stringify({
    url: local ? "made-up app on this machine"
      : film ? "a screen recording of the made-up app" : url, ok: res.ok,
    why: res.why ?? null, model: res.model ?? null, costUsd: res.costUsd,
    kept, calls, answer: res.text, serverHits: app?.hits ?? null }, null,
  1)}\n`);
  console.log(res.ok ? "ran" : `failed: ${res.why}`, kept.length, "kept",
    res.costUsd);
  await w.close();
  await app?.close();
}

await main(process.argv[2], process.argv[3]);
