// The rig of the proof: a client with a signed production plan and
// a signed generation plan for the piece `k1`, the tool host over a
// scripted Media whose files are real, the runner on the edit suite
// and a fake viewer.
import {
  marketingFlagger, marketingKeyedId, marketingScriptedClassifier,
  marketingStoreMakeAttempts, marketingTaskId, marketingTodoOf, type FinishJobs,
} from "@payroll/marketing/marketing";
import { marketingToolHost }
  from "../../marketing/tests/marketing/services/pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { flowFilmReader } from "../../host-prod/src/flow-film";
import { FILMS } from "./flow-films";
import { fakeViewer } from "../../marketing/tests/marketing/media-fake";
import {
  CLIENT, PERIOD, m2aRig, storeDoc,
} from "../../marketing/tests/marketing/services/m2a-kit";
import { finishRunner } from "../src";
import { realMedia } from "./real-media";

export { CLIENT };
export const PIECE = "k1";
export const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

const asset = (more: Record<string, unknown>) => ({
  purpose: "A shot of the piece", references: [], after: [],
  attempts: 1, accept: ["It matches the brief", "No text in frame",
    "The light is the same across shots"],
  why: "The route table's row, set on 2026-12-07 by the operator",
  promptData: "A cup of coffee on a marble counter, warm light",
  settings: [{ key: "size", value: "1080x1920" },
    { key: "seconds", value: "2" }], ...more });
/** What a signed plan confirms before anything paid is made. */
const confirmed = (a: ReturnType<typeof asset>) => ({ ...a, settings:
  [...a.settings as object[], { key: "confirmed",
    value: "brief,colours,words,sizes,rights" }] });

/** The plan: a still, three shots, a music bed and a voice that
 * costs more than its estimate. */
export const planBody = (b: any) => ({ ...b, assets: [
  asset({ id: "still-one", kind: "picture", attempts: 2,
    model: "nano_banana_3", estimate: 80_000, settings: [
      { key: "size", value: "1080x1920" }, { key: "seed", value: "7" }] }),
  asset({ id: "shot-one", kind: "film-from-still", after: ["still-one"],
    model: "happy_wan", estimate: 600_000 }),
  asset({ id: "shot-two", kind: "film-from-words",
    model: "muse_video_2_0", estimate: 600_000,
    settings: [{ key: "size", value: "1080x1920" },
      { key: "seconds", value: "2" }, { key: "seed", value: "140" }] }),
  asset({ id: "shot-three", kind: "film-from-words",
    model: "muse_video_2_0", estimate: 600_000,
    settings: [{ key: "size", value: "1080x1920" },
      { key: "seconds", value: "2" }, { key: "seed", value: "250" }] }),
  asset({ id: "music-one", kind: "music", model: "music_v2_5",
    estimate: 120_000, settings: [{ key: "seconds", value: "6" }] }),
  asset({ id: "voice-one", kind: "voice", model: "eleven_v4",
    estimate: 10_000, promptData: "A short line to be spoken.",
    settings: [{ key: "language", value: "en" }] }),
].map(confirmed), rejected: [{ covers: ["still-one", "shot-one", "shot-two",
  "shot-three", "music-one", "voice-one"],
  notApplicable: "The client's file names the one route." }],
  total: { total: 2_010_000 } });

const signed = { signOff: { by: "creative-director", date: "2026-12-06" } };

export async function finishRig(work: string, jobs?: FinishJobs) {
  const r = await m2aRig();
  await storeDoc(r, "production-plan", 1, "signed-off", signed);
  await storeDoc(r, "generation-plan", 1, "signed-off", signed, CLIENT,
    false, planBody);
  const m = realMedia(r.ports.files);
  const ports = { ...r.ports, media: m.media, viewer: fakeViewer({}) };
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const attempts = marketingStoreMakeAttempts(ports.store);
  const runner = finishRunner({ files: ports.files, work });
  const film = flowFilmReader(() => FILMS);
  const tools = marketingToolHost(ports, flagger, { make: { attempts,
    film },
    finish: { runner, ...(jobs ? { jobs } : {}) } });
  async function run(agent: string, artifact: string) {
    const step = { kind: "start", artifact, version: 1, period: PERIOD,
      by: agent, key: PIECE } as MarketingStep;
    const now = await ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never, step: "start",
      version: 1, key: PIECE, todo: marketingTodoOf(step), builtFrom: [],
      period: PERIOD, state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await ports.store.create(CLIENT, "task", task);
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  }
  const pieceId = marketingKeyedId("piece", CLIENT, PIECE);
  return { ...r, ports, tools, media: m, run, attempts, pieceId, runner };
}
export type FinishRig = Awaited<ReturnType<typeof finishRig>>;
