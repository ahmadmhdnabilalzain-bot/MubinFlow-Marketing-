// The render tool's rig: a client with a signed-off production plan
// for the piece `k1`, and the tool host over a fake renderer.
import { dropStandIn, fileInputs } from "./inputs-kit";
import { marketingFlagger, marketingScriptedClassifier,
  marketingTaskId, marketingTodoOf, type MarketingToolOptions,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { fakeSite, type FakeSiteOptions } from "../site-fake";
import {
  fakeMedia, fakeViewer, type FakeMediaOptions, type FakeViewerOptions,
} from "../media-fake";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

export const PIECE = "k1";
export const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

export type T9Options = { media?: FakeMediaOptions;
  viewer?: FakeViewerOptions; plan?: "signed-off" | "in-review" | "none";
  renders?: { stills: number; draft: number; final: number };
  pieceRenders?: { draft: number };
  failedRenders?: number; site?: FakeSiteOptions; looks?: number;
  rivalLooks?: number;
  workspace?: MarketingToolOptions["workspace"] };

/** A rig with the fakes wired in and the plan as asked. */
export async function t9Rig(o: T9Options = {}) {
  const r = await m2aRig();
  const plan = o.plan ?? "signed-off";
  if (plan !== "none") {
    await storeDoc(r, "production-plan", 1, plan, plan === "signed-off"
      ? { signOff: { by: "creative-director", date: "2026-12-06" } } : {});
  }
  const m = fakeMedia(r.ports.files, o.media);
  const s = fakeSite(r.ports.files, o.site);
  const ports = { ...r.ports, media: m.media,
    viewer: fakeViewer(o.viewer), site: s.site };
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(ports, flagger, {
    ...(o.renders ? { renders: o.renders } : {}),
    ...(o.pieceRenders ? { pieceRenders: o.pieceRenders } : {}),
    ...(o.failedRenders ? { failedRenders: o.failedRenders } : {}),
    ...(o.looks ? { looks: o.looks } : {}),
    ...(o.rivalLooks ? { rivalLooks: o.rivalLooks } : {}),
    ...(o.workspace ? { workspace: o.workspace } : {}) });
  /** The host of a run of `agent` on `artifact` for `key`. */
  async function run(agent: string, artifact: string,
    key: string | null = PIECE, kind = "start", version = 1) {
    const step = { kind, artifact, version, period: PERIOD, by: agent,
      ...(key === null ? {} : { key }) } as MarketingStep;
    const now = await ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never, step: kind,
      version, ...(key === null ? {} : { key }),
      todo: marketingTodoOf(step), builtFrom: [], period: PERIOD,
      state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await ports.store.create(CLIENT, "task", task);
    if (kind === "start" || kind === "submit") {
      await dropStandIn(r, artifact, version);
      await fileInputs(r, artifact);
    }
    return { host: tools.forRun({ client: CLIENT, agent: agent as never,
      task, step }), task, step };
  }
  return { ...r, ports, tools, media: m, site: s, run, client: CLIENT };
}
export type T9Rig = Awaited<ReturnType<typeof t9Rig>>;

/** A scene as an agent would send it. */
export const scene = (extra: Record<string, unknown> = {}) => ({
  piece: PIECE, route: "scene", source: "<html>seek</html>",
  mode: "stills", times: [0, 1], ...extra });

/** The maker of the video deliverable, on its start step. */
export const maker = (r: T9Rig, key: string | null = PIECE) =>
  r.run("film-editor", "video-deliverable", key);
