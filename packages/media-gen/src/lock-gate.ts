// The gate before spend: a film request that uses an asset which is
// not locked is refused, in words, before any paid call. Shots name
// their characters, products and place as the planner does.
import type { ShotIn } from "./film-plan";
import { latest, type Registry } from "./lock-registry";
import { stressPlan } from "./lock-stress";
import type { AssetKind } from "./lock-types";

export type GateOut = { ok: true } | { ok: false; message: string;
  unlocked: { shot: string; asset: string; why: string }[] };

type Use = { shot: string; id: string; kind: AssetKind };

function uses(shots: ShotIn[]): Use[] {
  const out: Use[] = [];
  for (const s of shots) {
    for (const id of s.characters ?? []) {
      out.push({ shot: s.id, id, kind: "character" });
    }
    for (const id of s.products ?? []) {
      out.push({ shot: s.id, id, kind: "product" });
    }
    if (s.place !== undefined) {
      out.push({ shot: s.id, id: s.place, kind: "place" });
    }
  }
  return out;
}

/** Refuses a film whose frames use an unregistered or draft asset. */
export function lockGate(reg: Registry, shots: ShotIn[]): GateOut {
  const bad: { shot: string; asset: string; why: string }[] = [];
  for (const u of uses(shots)) {
    const cur = latest(reg, u.id);
    if (!cur) bad.push({ shot: u.shot, asset: u.id,
      why: `${u.kind} is not in the registry` });
    else if (cur.kind !== u.kind) bad.push({ shot: u.shot, asset: u.id,
      why: `registered as a ${cur.kind}, used as a ${u.kind}` });
    else if (cur.status !== "locked") bad.push({ shot: u.shot,
      asset: u.id, why: `draft; lock needs ${stressPlan(u.kind)}` });
  }
  if (bad.length === 0) return { ok: true };
  const first = bad[0]!;
  return { ok: false, unlocked: bad,
    message: `refused before spend: ${bad.length} use(s) of an unlocked `
      + `asset, first "${first.asset}" in shot "${first.shot}" `
      + `(${first.why})` };
}
