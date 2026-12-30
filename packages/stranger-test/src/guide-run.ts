// The guide task: a model is given only the short guide (words and
// pictures) and places the mark on each layout. The checker measures.
import type { ModelSession, RunLimits } from "@payroll/marketing-runner";
import { z } from "zod";
import { judgeAll, type Guide, type Judged, type Layout,
  type Placement } from "./guide";
import { worst, type Check } from "./types";

const SYSTEM = "You apply a brand guide. You are given only the guide. "
  + "Place the logo on each layout the way the guide says: its "
  + "position and size in px on the layout (x and y of the top left "
  + "corner, w and h) and the colour version. Use `see` to look at a "
  + "picture of the guide or a layout by name. Call "
  + "`submit_placements` once with one placement for every layout.";

const Out = z.strictObject({ placements: z.array(z.strictObject({
  layout: z.string(), x: z.number(), y: z.number(), w: z.number(),
  h: z.number(), version: z.string() })) });

const SCHEMA = { type: "object", additionalProperties: false,
  required: ["placements"], properties: { placements: { type: "array",
    items: { type: "object", additionalProperties: false,
      required: ["layout", "x", "y", "w", "h", "version"], properties: {
        layout: { type: "string" }, x: { type: "number" },
        y: { type: "number" }, w: { type: "number" },
        h: { type: "number" }, version: { type: "string" } } } } } };

/** The first message: the guide, its numbers, the layouts. */
export function guidePrompt(g: Guide, ls: Layout[], aspect: number):
  string {
  const rows = ls.map((l) => `- ${l.id}: a ${l.kind} layout, `
    + `${l.width} by ${l.height} px; keep clear of `
    + JSON.stringify(l.obstacles ?? [])).join("\n");
  return [g.text, "# Numbers of the guide",
    `Clear space: ${g.clearSpace} of the mark's height on every side, `
    + `from the edges and from other elements.`,
    `Minimum height: ${g.minHeightPx} px.`,
    `Colour versions: ${JSON.stringify(g.versions)}.`,
    `The mark is ${aspect.toFixed(3)} times as wide as it is tall; `
    + `keep that ratio.`, "# Layouts", rows].join("\n\n");
}

function names(g: Guide, ls: Layout[]): Map<string, string> {
  const m = new Map<string, string>();
  for (const i of g.images ?? []) m.set(i.name, i.path);
  for (const l of ls) if (l.image) m.set(l.id, l.image);
  return m;
}

type Got = { placements?: Placement[]; error?: string; cost: number };

const TOOLS = (pics: Map<string, string>) => [
  { name: "see", description: "Shows a picture by name.",
    inputSchema: { type: "object", required: ["name"], properties: {
      name: { type: "string", enum: [...pics.keys()] } } } },
  { name: "submit_placements", description: "Submits the placements.",
    inputSchema: SCHEMA as never }];

function desk(pics: Map<string, string>) {
  let sent: unknown;
  return { sent: () => sent,
    dispatch: async (name: string, input: unknown) => {
      const pic = name === "see"
        ? pics.get(String((input as { name?: string }).name)) : undefined;
      if (pic) return { text: "Here.",
        images: [{ path: pic, mediaType: "image/png" }] };
      if (name === "submit_placements" && sent === undefined) {
        sent = input; return { text: "Received.", images: [] };
      }
      return { text: "Refused.", images: [] };
    } };
}

async function attempt(s: ModelSession, model: string, limits: RunLimits,
  g: Guide, ls: Layout[], aspect: number): Promise<Got> {
  const pics = names(g, ls), d = desk(pics);
  const end = await s.run({ system: SYSTEM, model, limits, native: [],
    first: guidePrompt(g, ls, aspect), emit: () => {},
<<<<<<< HEAD
    signal: AbortSignal.timeout(limits.maxSeconds * 1000),
    tools: TOOLS(pics), dispatch: d.dispatch }).catch(() => undefined);
||||||| merged common ancestors
    first: guidePrompt(g, ls, aspect), emit: () => quiet.heard(),
    signal: ctl.signal, tools: TOOLS(pics), dispatch: d.dispatch })
    .catch(() => undefined).finally(() => quiet.done());
=======
    signal: new AbortController().signal, tools: TOOLS(pics),
      dispatch: d.dispatch })
    .catch(() => undefined);
>>>>>>> origin/claude/w-fourth-join
  const cost = end?.costMicros ?? 0;
  const p = Out.safeParse(d.sent());
  return p.success ? { placements: p.data.placements, cost }
    : { cost, error: d.sent() === undefined
      ? "no placements were submitted"
      : "the placements were not the asked shape" };
}

/** Runs the guide task; a bad answer is retried once. */
export async function guideCheck(s: ModelSession, model: string,
  limits: RunLimits, g: Guide, ls: Layout[], aspect: number):
  Promise<{ check: Check; costMicros: number }> {
  let cost = 0, last: Got = { cost: 0 };
  for (let i = 0; i < 2; i++) {
    last = await attempt(s, model, limits, g, ls, aspect);
    cost += last.cost;
    if (last.placements) break;
  }
  const judged: Judged[] = last.placements
    ? judgeAll(last.placements, ls, g, aspect) : [];
  const good = judged.filter((j) => j.ok).length;
  const ok = last.placements !== undefined && good === ls.length
    && ls.length >= 3;
  const summary = !last.placements ? `${last.error}`
    : ok ? `${good} of ${ls.length} placements right`
      : judged.filter((j) => !j.ok).map((j) => `${j.layout}: `
        + j.faults.join(", ")).join("; ");
  return { costMicros: cost, check: { id: "guide",
    title: "Blind guide task", verdict: worst([ok ? "passed" : "failed"]),
    summary, evidence: { layouts: ls.length, rightOf: good, judged,
      placements: last.placements ?? null } } };
}
