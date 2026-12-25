// What the owner's own files decide about the knowledge map (LEDGER
// 4on, 5di, 4tz): each check returns its faults, [] when the map holds
// to them. `repoFaults` runs them all; tools/build-pool.mjs refuses on
// any.
import fs from "node:fs";
import path from "node:path";
import { plan, loadMap, staleLeftOut } from "./pool-map.mjs";
import { SERVICES, PICTURE_PACKS, resolve, dirOf } from "./pool-packs.mjs";
import { WEB_ORDER, FILE_OWNERS, OWNERS } from "./pool-steps.mjs";

const json = (root, f) => JSON.parse(fs.readFileSync(path.join(root, f),
  "utf8"));
const has = (root, f) => fs.existsSync(path.join(root, f));

/** Where each source sits: Map(source -> [{service, segment, inline}]). */
export function seats(root, map) {
  const by = new Map();
  for (const e of plan(root, map).entries) {
    const list = by.get(e.source) ?? [];
    for (const s of e.services) list.push({ service: s,
      segment: e.segment, inline: e.inline });
    by.set(e.source, list);
  }
  return by;
}

/** The door's module list and each service's documents agree: every
 * module a service carries has its document in that service's pool,
 * and no document of a module the service does not carry is there. */
export function doorFaults(root, map, reg) {
  const faults = [], by = seats(root, map);
  const pooled = (f) => by.has(f);
  for (const s of SERVICES) {
    const mine = map.services[s]?.rules ?? [];
    for (const id of mine) {
      if (!reg.modules.some((m) => m.id === id)) faults.push(`${s}: `
        + `rule ${id} is not a module of the door`);
    }
    for (const m of reg.modules) {
      const carried = mine.includes(m.id);
      for (const f of m.files.filter(pooled)) {
        const at = by.get(f).find((x) => x.service === s);
        if (carried && !at) faults.push(`${s}: module ${m.id} is carried`
          + ` but ${f} is not in its pool`);
        else if (carried && !["rules", "review-bar"].includes(at.segment)) {
          faults.push(`${s}: ${f} of ${m.id} sits in ${at.segment}`);
        } else if (!carried && at && ["rules", "review-bar"].includes(
          at.segment)) faults.push(`${s}: ${f} is in its pool but module `
          + `${m.id} is not carried`);
      }
    }
  }
  return faults;
}

/** Pack rules equal 4on (the map's aliases), plus pictures and video. */
export function packFaults(root, map) {
  const faults = [], rows = json(root, "org/pack-services.json").packs;
  for (const [id, row] of Object.entries(rows)) {
    const want = resolve(row, map.aliases, map.ignore);
    const held = PICTURE_PACKS.includes(id) ? ["pictures-and-video"] : [];
    const exp = SERVICES.filter((s) => want.includes(s) || held.includes(s));
    const dir = dirOf(id, root);
    const rule = map.sources.find((r) => r.match === dir && !r.pattern);
    if (!rule) { faults.push(`${id}: no rule in the map`); continue; }
    const got = rule.services === "all" ? [...SERVICES] : rule.services;
    if (JSON.stringify([...got].sort()) !== JSON.stringify([...exp]
      .sort())) faults.push(`${id}: map says ${got.join(",")}, 4on says `
      + exp.join(","));
  }
  return faults;
}

/** A file named in org/pack-file-services.json sits in its services
 * only (4on, file level). */
export function fileFaults(root, map) {
  const faults = [], by = seats(root, map);
  const rows = json(root, "org/pack-file-services.json").packs;
  for (const [id, list] of Object.entries(rows)) {
    for (const row of list) {
      const want = resolve(row.services, map.aliases, map.ignore);
      for (const f of row.files) {
        const rel = `${dirOf(id, root)}/${f}`;
        const got = (by.get(rel) ?? []).map((x) => x.service).sort();
        if (JSON.stringify(got) !== JSON.stringify([...want].sort())) {
          faults.push(`${rel}: in ${got.join(",") || "none"}, want `
            + want.join(","));
        }
      }
    }
  }
  return faults;
}

/** Order steps (5di, 4gl): a step is carried whole only where it is
 * owned; a website order file is an order step of the website only. */
export function stepFaults(root, map) {
  const faults = [], by = seats(root, map);
  for (const [file, owners] of Object.entries(FILE_OWNERS)) {
    for (const at of by.get(file) ?? []) {
      if (at.segment !== "order-steps") faults.push(`${file}: in ${at.service} `
        + `as ${at.segment}`);
      else if (at.inline !== owners.includes(at.service)) {
        faults.push(`${file}: ${at.service} carries it `
          + `${at.inline ? "whole" : "listed"}, owners are ${owners}`);
      }
    }
  }
  for (const [file, list] of by) {
    if (!WEB_ORDER.test(file)) continue;
    for (const at of list) {
      if (at.segment === "order-steps" && at.service !== "website") {
        faults.push(`${file}: a website order file in ${at.service}'s `
          + "order steps");
      }
    }
  }
  return faults;
}

/** The packs that own steps exist in the map's rules. */
export const stepPackFaults = (map) => Object.keys(OWNERS).filter((id) =>
  !map.sources.some((r) => r.match.endsWith(`/${id}`) && r.pattern))
  .map((id) => `${id}: no order-step rule`);

/** Every check, against the root's own files (those that exist). */
export function repoFaults(root) {
  const map = loadMap(root);
  if (!map || !has(root, "org/pack-services.json")) return [];
  const out = [...packFaults(root, map), ...stepFaults(root, map),
    ...stepPackFaults(map), ...staleLeftOut(root, map).map((f) =>
      `leftOut ${f}: no such file`)];
  if (has(root, "org/pack-file-services.json")) {
    out.push(...fileFaults(root, map));
  }
  if (has(root, "org/model-door.json")) {
    out.push(...doorFaults(root, map, json(root, "org/model-door.json")));
  }
  return out;
}
