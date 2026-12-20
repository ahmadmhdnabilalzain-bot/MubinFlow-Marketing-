// Refuses a binding that cannot work, with the reason, before any of it
// runs. An empty list means the spec is sound.
import type { Range } from "./ease";
import type { EventSpec } from "./types";

const finite = (v: number): boolean => Number.isFinite(v);

function rangeProblems(rs: Range[]): string[] {
  const out: string[] = [];
  if (rs.length === 0) out.push("no parameter is bound");
  for (const r of rs) {
    if (!r.param) out.push("a range has no parameter name");
    if (!finite(r.from) || !finite(r.to)) {
      out.push(`${r.param}: from and to must be finite numbers`);
    }
  }
  return out;
}

function stagesProblems(s: Extract<EventSpec, { kind: "stages" }>):
  string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  let at = -1;
  if (s.stages.length === 0) out.push("a timeline needs a stage");
  for (const g of s.stages) {
    if (seen.has(g.name)) out.push(`stage ${g.name} is named twice`);
    seen.add(g.name);
    if (!(g.at >= 0) || g.at < at) {
      out.push(`stage ${g.name} starts out of order or before 0`);
    }
    at = g.at;
    if ((g.duration ?? 0) < 0) out.push(`stage ${g.name}: negative time`);
    for (const k of Object.keys(g.params)) {
      if (!(k in s.start)) out.push(`stage ${g.name}: ${k} has no start`);
    }
  }
  if (s.loopMs !== undefined && !(s.loopMs > 0)) {
    out.push("loopMs must be above 0");
  }
  return out;
}

export function checkSpec(spec: EventSpec): string[] {
  switch (spec.kind) {
    case "appear":
      return [...rangeProblems(spec.params),
        ...(spec.duration >= 0 ? [] : ["duration is negative"]),
        ...((spec.threshold ?? 0.3) >= 0 && (spec.threshold ?? 0.3) <= 1
          ? [] : ["threshold must be 0..1"])];
    case "scrollInView":
    case "whileScrolling":
      return rangeProblems(spec.params);
    case "hover":
      return [...rangeProblems(spec.params),
        ...(spec.duration >= 0 ? [] : ["duration is negative"])];
    case "mouseMove":
      return spec.params.length ? [] : ["no parameter is bound"];
    case "stages": return stagesProblems(spec);
    case "breakpoints":
      return spec.rules.length ? [] : ["no breakpoint rule"];
    case "scrub":
      return Number.isInteger(spec.frames) && spec.frames >= 2
        ? [] : ["a sequence needs 2 or more whole frames"];
  }
}
