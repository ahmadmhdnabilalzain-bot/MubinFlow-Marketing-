// The finishing engines, by data. A final is never the FFmpeg draft
// engine: `final` is the professional engine the configuration names
// (Blender by default; Resolve only where a session is given), and the
// draft engine answers drafts and stills only. A deliverable asked of
// the draft engine is refused. Blender is "on" when its Python is on
// the machine, and "not connected" (naming the install script) when it
// is not.
import {
  marketingEditBlenderEngine, marketingEditDraftEngine,
  marketingEditFindBlender, marketingEditResolveEngine,
  type MarketingEditEngine,
} from "@payroll/marketing-edit";
import type { FinishRunner } from "@payroll/marketing/marketing";
import type { HostConfig } from "./config";
import type { PartBook } from "./parts";

export const INSTALL = "packages/studio/three-d/scripts/install-blender.sh";

type Render = MarketingEditEngine["render"];
type Refusal = Awaited<ReturnType<Render>>;

const refused = (message: string): Refusal => ({ ok: false,
  refusals: [{ where: "finishing", message }] }) as Refusal;

/** The engines the host holds, and the one that makes a final. */
export type Finishing = {
  /** The professional engine for a final, or undefined. */
  final: MarketingEditEngine | undefined;
  /** The draft engine, for drafts and stills. */
  draft: MarketingEditEngine | undefined;
  /** Renders by purpose: a deliverable never comes from the draft. */
  render: (purpose: "draft" | "final", ...a: Parameters<Render>) =>
  ReturnType<Render>;
};

export type FinishingDeps = { resolve?: Parameters<
  typeof marketingEditResolveEngine>[0]; python?: string | undefined;
  /** A runner of `film_finish` in place of the edit suite's (tests). */
  runner?: FinishRunner };

/** Builds the engines named; reports each. */
export function buildEngines(c: HostConfig, parts: PartBook,
  d: FinishingDeps = {}): Finishing {
  const want = new Set(c.finishing.engines);
  const pro: Record<string, MarketingEditEngine | undefined> = {};
  if (want.has("blender")) {
    const py = d.python ?? marketingEditFindBlender();
    if (py) { pro.blender = marketingEditBlenderEngine({ python: py });
      parts.on("finishing:blender", "the final engine"); } else {
      parts.notConnected("finishing:blender", "Blender is not on this "
        + `machine: run ${INSTALL} or set MARKETING_BPY_PYTHON`);
    }
  } else parts.off("finishing:blender");
  if (want.has("resolve")) {
    if (d.resolve) { pro.resolve = marketingEditResolveEngine(d.resolve);
      parts.on("finishing:resolve", "where configured"); } else {
      parts.notConnected("finishing:resolve", "no Resolve Studio "
        + "session is given to this host");
    }
  } else parts.off("finishing:resolve");
  const draft = want.has("draft") ? marketingEditDraftEngine : undefined;
  if (draft) parts.on("finishing:draft", "drafts and stills only; "
    + "never a final"); else parts.off("finishing:draft");
  const final = pro[c.finishing.final];
  return { final, draft, render: (purpose, t, o) => {
    const mode = o.mode;
    if (purpose === "final" || (mode !== "draft" && mode !== "stills")) {
      return final ? final.render(t, o) : Promise.resolve(refused(
        "no professional finishing engine is connected: a final is "
        + `never made by the draft engine (see ${INSTALL})`));
    }
    return draft ? draft.render(t, o) : Promise.resolve(refused(
      "the draft engine is off"));
  } };
}
