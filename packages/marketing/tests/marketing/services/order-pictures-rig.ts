// The shared setting of the `order_pictures` host tests.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  marketingConsentAsk, marketingReadSaid, marketingFlagger,
  marketingScriptedClassifier,
  marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

export { CLIENT };
const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

export const YES = "yes please";
type Says = "yes" | "no" | "unclear" | "not_mentioned";
export const ASK = "May we use it on your website?";
/** Our look at a picture that may be used. */
export const CLEAN = { shows: "a screen", own: true, sharp: true,
  privateData: false, face: false, child: false };
const dir = mkdtempSync(join(tmpdir(), "op-"));
export function picture(name: string, filter: string, size: string) {
  const out = join(dir, name);
  const sep = filter.includes("=") ? ":" : "=";
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i",
    `${filter}${sep}size=${size}`, "-frames:v", "1", out]);
  return new Uint8Array(readFileSync(out));
}

export async function rig(agent = "client-onboarding", more: object = {}) {
  const r = await m2aRig();
  const w = await r.ports.store.create(CLIENT, "intake", { client: CLIENT,
    files: [], website: "https://bakery.example/", socialLinks: [],
    notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
  if (!w.ok) throw new Error(w.message);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger, {
    walk: { allowLocal: true, ownHosts: ["127.0.0.1"] },
    looker: async () => CLEAN, ...more });
  const step = { kind: "start", artifact: "client-brief", version: 1,
    period: PERIOD, by: agent } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "client-brief" as never,
    step: "start", version: 1, todo: marketingTodoOf(step), builtFrom: [],
    period: PERIOD, state: "running" as const,
    createdAt: "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  const host = tools.forRun({ client: CLIENT, agent: agent as never, task,
    step });
  const call = async (input: object) =>
    ask(await host.call("order_pictures", { why: "test", ...input }));
  let clock = Date.parse("2026-12-06T09:00:00Z");
  /** Lines added to the client's chat, each later than the last. */
  const lines = async (...add: { from: "agent" | "client";
    text: string }[]) => {
    const turns = add.map((l) => ({ ...l,
      at: new Date(clock += 1000).toISOString() }));
    const old = await r.ports.store.get(CLIENT, "intake-chat", CLIENT);
    const c = old.ok
      ? await r.ports.store.replace(CLIENT, "intake-chat", { ...old.record,
        turns: [...old.record.turns, ...turns] }, old.version)
      : await r.ports.store.create(CLIENT, "intake-chat", {
        client: CLIENT, order: "o1", service: "website", status: "open",
        scenario: "upgrade", turns, floor: {}, benchmarks: [], brief: {},
        briefVersion: 0, uploads: [], study: null, ready: false,
        startedAt: turns[0]!.at } as never);
    if (!c.ok) throw new Error(c.message);
  };
  /** The client writes; `says` is what the answering agent declares of
   * it (null: no field at all); `second` what the second seat answers,
   * the same when left out, null when it gives none. */
  const said = async (text: string, says: Says | null = "not_mentioned",
    picture = "*", chat = "intake-chat/website",
    second?: Says | "condition" | null) => {
    await lines({ from: "client", text });
    const one = (x: Says) => [{ picture, says: x }, ...picture === "*" ? []
      : [{ picture: "*", says: "not_mentioned" as const }]];
    const other = second === undefined ? says ?? "not_mentioned" : second;
    await marketingReadSaid({ ...r.ports,
      second: other === null ? undefined : async () => one(other
        === "condition" ? "yes" : other).map((e) => ({ ...e,
        condition: other === "condition" })) },
    { client: CLIENT, chat, at: new Date(clock).toISOString(), words: text,
      first: says === null ? undefined : one(says) });
  };
  /** We write; nothing is asked. */
  const wrote = (text: string) => lines({ from: "agent", text });
  /** Our question about one thing goes out and is filed. */
  const asked = async (kind: "page" | "picture" | "list",
    subject: string, words = ASK) => {
    await wrote(words);
    const id = await marketingConsentAsk(r.ports.store, { client: CLIENT,
      kind, subject, words, at: new Date(clock).toISOString(),
      chat: "intake-chat/website" });
    if (!id) throw new Error("not filed");
    return id;
  };
  /** The next moment after all that was written. */
  const stamp = () => new Date(clock += 1000).toISOString();
  const filed = async () => {
    const l = await r.ports.store.list(CLIENT, "web-material");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const upload = async (bytes: Uint8Array, ext = "png") => {
    const p = await r.ports.files.put(CLIENT, { purpose: "other", bytes,
      extension: ext });
    if (!p.ok) throw new Error(p.message);
    return p.ref;
  };
  return { r, call, said, wrote, asked, filed, upload, lines, stamp };
}
