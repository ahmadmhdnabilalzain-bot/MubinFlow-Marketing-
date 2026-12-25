// Does each call truly carry what its step must (the owner asks for proof
// that agents reach the pool)? For every agent and every step it does, the
// live door assembles the call with no model behind it, and the text that
// would be sent is searched for each file the step map names.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { documentActions, guidesOfSafe } from "./actions.mjs";
import { resolveServices, SERVICES, REPO } from "./knowledge-pool.mjs";
import { doorOf } from "./usage.mjs";

const json = (root, f) => JSON.parse(fs.readFileSync(path.join(root, f),
  "utf8"));

/** The pool services of a step: those of every group that lists it. */
export function servicesOfStep(root, artifact, groups) {
  const out = [];
  for (const g of groups.filter((x) => x.artifacts.includes(artifact))) {
    try { out.push(...resolveServices(g.id, root)); } catch { /* none */ }
  }
  return out.length ? [...new Set(out)] : [...SERVICES];
}

/** Every (agent, step): the producer makes, each reviewer judges. */
export function pairs(root = REPO) {
  const groups = json(root, "org/services.json").services;
  return json(root, "org/artifacts.json").artifacts.flatMap((a) => [
    { agent: a.producer, judge: false },
    ...(a.reviewers ?? []).map((agent) => ({ agent, judge: true })),
  ].map((w) => ({ ...w, step: a.id,
    services: servicesOfStep(root, a.id, groups) })));
}

// a pointer, not a page: the call carries the pages it names
const HANDOVER = "org/craft-handover.json";

/** The guide files the step's actions name (org/artifact-actions.json
 * and org/actions.json). `named` holds those the call's record lists by
 * their own name; `files` also holds the pages a hand-over points to. */
export function mustOf(pair, root = REPO) {
  const ids = documentActions(pair.step, { judge: pair.judge, root });
  const { guides, gaps } = guidesOfSafe(ids, { root });
  const own = (g) => g.file === HANDOVER ? g.sections.slice(1) : [g.file];
  return { ids, gaps: gaps.map((g) => g.why),
    files: [...new Set(guides.flatMap(own))],
    named: new Set(guides.filter((g) => g.file !== HANDOVER)
      .map((g) => g.file)) };
}

const lines = (root, f) => {
  const p = path.join(root, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8").split("\n")
    .map((l) => l.trim()).filter((l) => l.length >= 30) : [];
};

/** True when the text holds a line of the file: the proof that the file
 * was sent, not only recorded. */
export const inText = (root, file, text) =>
  lines(root, file).some((l) => text.includes(l));

/** What one call of a pair carried: { files, text } or { error }. */
export function callOf(pair, service, ids, root = REPO) {
  try {
    const k = doorOf({ role: pair.agent, step: pair.step, service,
      services: [service], actions: ids,
      stepKind: pair.judge ? "review" : "make", root: os.tmpdir() },
    os.tmpdir(), root);
    const c = k.pool.carried;
    return { files: [...c.whole, ...Object.keys(c.part)],
      text: [k.text, k.guides, k.passageBlock].join("\n") };
  } catch (e) { return { error: e.message }; }
}

/** One table row of a pair. */
export function reachOf(pair, root = REPO, call = callOf) {
  const { ids, files, named, gaps } = mustOf(pair, root);
  const carried = new Set(), missing = [...gaps];
  if (!files.length) missing.push("no guide is named for this step");
  for (const service of pair.services) {
    const k = call(pair, service, ids, root);
    if (k.error) { missing.push(`${service}: ${k.error}`); continue; }
    k.files.forEach((f) => carried.add(f));
    k.files.forEach((f) => carried.add(f));
    for (const f of files) {
      if (!inText(root, f, k.text)
        || named?.has(f) && !k.files.includes(f)) {
        missing.push(`${service}: ${f}`);
      } else carried.add(f);
    }
  }
  return { ...pair, ids, must: files, carried: [...carried], missing };
}
