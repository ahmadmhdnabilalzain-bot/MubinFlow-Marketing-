// The rehearsal of the floor-guidelines run (LEDGER 4mq): the same
// code, the same study files and the same questions, with scripted
// seats that answer the way the models would and cost nothing. The
// script makes the run meet what can go wrong: a slip of shape (repaired
// in a short turn), a call with no answer (the run is held, its answered
// parts kept), a resume from the kept parts, a checker that slips and
// then refuses a guideline (a revision), a rerun that asks no seat for an
// answer already kept, and the filing of the set. It
// runs in a copy of the study, so nothing of the real floor is written.
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { MARKETING_FLOOR_SECTOR_MAX } from "@payroll/contract";
import type { MarketingCouncilMember } from "./council-types";
import { marketingFloorGuidelines } from "./floor-guide";
import { marketingFloorMaxOut } from "./floor-guide-limits";
import {
  marketingFloorGuidelinesInUse,
} from "./floor-guide-use";
import { marketingReadFloorStudy, MARKETING_FLOOR_DIR }
  from "./floor-guide-study";
import { marketingLoadFloorGuidelines } from "./floor-guide-write";

type Sites = { id: string; sector: string }[];
const POINTS = ["type", "colour", "layout", "navigation", "imagery",
  "motion", "interaction", "content", "speed", "phone"];
const CHECKS = ["picture", "page-capture", "film", "measure"];

/** The `- id (sector): name` lines of a question. */
const sitesOf = (prompt: string): Sites => [...prompt.matchAll(
  /^- (\S+) \((\S+)\): /gm)].map((m) => ({ id: m[1] as string,
  sector: m[2] as string }));

const gl = (id: string, point: string, sites: string[], n: number,
  sentence = `The ${point} point is met the way the study shows, case ${n}.`
) => ({ id, point, sentence, sites, check: CHECKS[n % 4] });

/** The third site that `rh-colour-0` cites, and the checker will not
 * accept: it is pruned from the guideline, which is filed with two. */
const weak = (sites: Sites): string =>
  (sites[15 % sites.length] as { id: string }).id;

/** A general set from the sites a question lists. */
function general(sites: Sites) {
  return POINTS.flatMap((p, k) => [0, 1].map((j) => gl(`rh-${p}-${j}`, p,
    [(sites[(k * 2 + j) % sites.length] as { id: string }).id,
      (sites[(k * 2 + j + 7) % sites.length] as { id: string }).id,
      ...(p === "colour" && j === 0 ? [weak(sites)] : [])],
    k + j)));
}

/** The sectors a batch question asks for, with a guideline each. */
function sectors(prompt: string) {
  const asked = /guidelines of these sectors: ([^.]+)\./.exec(prompt)?.[1]
    ?.split(", ") ?? [];
  const sites = sitesOf(prompt);
  return asked.map((sector, k) => ({ sector, guidelines: [gl(
    `rh-${sector}-first`, "layout", [(sites.find((s) => s.sector === sector)
      ?? sites[0] as { id: string }).id], k)] }));
}

/** A patch that fills the first site's sector past its limit. */
function overfill(prompt: string) {
  const site = sitesOf(prompt)[0] as { id: string; sector: string };
  return { sectors: [{ sector: site.sector, guidelines: Array.from(
    { length: MARKETING_FLOOR_SECTOR_MAX }, (_, k) => gl(
      `rh-${site.sector}-extra-${k}`, "layout", [site.id], k)) }] };
}

export type Rehearsal = { ok: boolean; problems: string[];
  steps: string[]; writerCalls: number; checkerCalls: number;
  repairs: number };

/** The ids of the guidelines a checker's question carries. */
const idsOf = (json: string): string[] => (JSON.parse(json) as
  { guidelines?: { id: string }[] }).guidelines?.map((g) => g.id) ?? [];

type Script = { n: number; calls: string[]; limits: (number | undefined)[] };
const seat = (vendor: string, model: string, s: Script,
  say: (n: number, prompt: string) => string | Error):
  MarketingCouncilMember => ({ id: vendor, vendor, model,
  async ask(a) {
    s.calls.push(a.prompt);
    s.limits.push(a.maxOutputTokens);
    const r = say(s.calls.length - 1, a.prompt);
    if (r instanceof Error) throw r;
    return { text: r, costUsd: 0 };
  } });

/** Rehearses the run on a copy of the study under `root`. */
export async function marketingFloorRehearse(i: { root: string;
  floorDir?: string; writerModel: string; checkerModel: string;
  now?: () => string }): Promise<Rehearsal> {
  const floor = i.floorDir ?? MARKETING_FLOOR_DIR;
  const tmp = mkdtempSync(path.join(tmpdir(), "floor-rehearse-"));
  const problems: string[] = [];
  const steps: string[] = [];
  const need = (ok: boolean, step: string, why: string) => {
    if (ok) steps.push(step); else problems.push(`${step}: ${why}`);
  };
  try {
    mkdirSync(path.join(tmp, "org"), { recursive: true });
    cpSync(path.join(i.root, "org/runtime.json"),
      path.join(tmp, "org/runtime.json"));
    cpSync(path.join(i.root, floor), path.join(tmp, floor),
      { recursive: true });
    for (const f of readdirSync(path.join(tmp, floor))) {
      if (/^guidelines(-.+)?\.md$/.test(f)) {
        rmSync(path.join(tmp, floor, f), { force: true });
      }
    }
    rmSync(path.join(tmp, "org/floor-guidelines.json"), { force: true });
    const study = marketingReadFloorStudy(tmp, floor);
    const parts = path.join(tmp, "parts");
    const run = async (w: MarketingCouncilMember,
      c: MarketingCouncilMember) => marketingFloorGuidelines({ root: tmp,
      floorDir: floor, writer: w, checker: c, partsDir: parts,
      // a rehearsal's refusals are all answered: no talk goes up
      ruler: seat("anthropic", i.checkerModel,
        { n: 0, calls: [], limits: [] }, () => "{}"),
      // the real study is long and drafted in parts: so is the rehearsal
      oneCallChars: 0,
      ...(i.now === undefined ? {} : { now: i.now }) });
    // run 1: a slip in the general part, repaired; then a batch gets no
    // answer, so the run is held with the parts it has
    const w1: Script = { n: 0, calls: [], limits: [] };
    const first = await run(seat("anthropic", i.writerModel, w1, (n, p) =>
      n === 0 ? JSON.stringify({ general: [{ id: "x" }] })
        : /broke the shape/.test(p)
          ? JSON.stringify({ general: general(sitesOf(w1.calls[0]!)) })
          : n >= 3 ? new Error("HTTP 524") : JSON.stringify({
            sectors: sectors(p) })), seat("anthropic", i.checkerModel,
      { n: 0, calls: [], limits: [] }, () => "{}"));
    need(first.status === "held" && w1.calls.some((p) =>
      /broke the shape/.test(p)), "a slip of shape is repaired and a "
      + "silent call holds the run", `status ${first.status}`);
    need(existsSync(parts) && readdirSync(parts).length === 2,
      "answered parts are kept", "the general and one batch were not kept");
    // run 2: resume; the checker slips, then refuses a guideline
    let ids: string[] = [];
    let slipped = false;
    let refused = false;
    const w2: Script = { n: 0, calls: [], limits: [] };
    const c2: Script = { n: 0, calls: [], limits: [] };
    let known = ""; // a repair turn lists no sites: use the last list
    const say2 = (_n: number, p: string): string => {
      if (sitesOf(p).length > 0) known = p;
      const fix = /would have \d+ guide/.test(p);
      if (fix || /only the guidelines you change/.test(p)) {
        return JSON.stringify({ general: [gl("rh-type-0", "type",
          sitesOf(known).slice(0, 2).map((s) => s.id), 0,
          "Body text is fixed to be plainly readable now.")],
        words: "I made the body text line readable.",
        ...(fix ? {} : overfill(p)) });
      }
      return /write only the general/.test(p) ? JSON.stringify({
        general: general(sitesOf(p)) }) : JSON.stringify({
        sectors: sectors(p) });
    };
    const second = await run(seat("anthropic", i.writerModel, w2, say2),
      seat("anthropic", i.checkerModel, c2,
    (_n, p) => {
      const sent = /GUIDELINES:\n(\{.*\})\n/.exec(p)?.[1];
      if (sent !== undefined) ids = idsOf(sent);
      if (!slipped) { slipped = true; return "Verdicts below, in words."; }
      const refuse = !refused && ids.some((x) => x.startsWith("rh-type-0@"));
      refused ||= refuse;
      const no = (id: string) => (refuse && id.startsWith("rh-type-0@"))
        || id === `rh-colour-0@${weak(study.sites)}`;
      return JSON.stringify({ verdicts: ids.map((id) => ({ id,
        ok: !no(id), why: no(id) ? (id.startsWith("rh-type")
          ? "vague: no number a gate can read"
          : "its study did not measure this") : "backed" })) });
    }));
    need([...w1.limits, ...w2.limits].every((n) => n !== undefined
      && n <= marketingFloorMaxOut()), "every writer answer is limited "
      + "to end before a call's time", "an answer had no limit");
    need(second.status === "accepted", "the run resumes, a checker slip "
      + "is repaired and a refusal goes back as a revision",
    second.status === "held" ? second.why : second.status);
    need(w2.calls.some((p) => /would have \d+ guide/.test(p)),
      "a patch over a sector's limit is repaired",
      "no repair turn named the sector's count");
    need(w2.calls.length > 0 && !w2.calls.some((p) =>
      /write only the general/.test(p)), "kept parts are not asked again",
    "the general part was asked again");
    // run 3: the same run again; every answer is kept, so no seat is asked
    const w3: Script = { n: 0, calls: [], limits: [] };
    const c3: Script = { n: 0, calls: [], limits: [] };
    const none = () => new Error("asked again, though kept");
    const third = await run(seat("anthropic", i.writerModel, w3, none),
      seat("anthropic", i.checkerModel, c3, none));
    need(third.status === "accepted" && c3.calls.length === 0
      && w3.calls.length === 0, "kept checker answers are not asked again",
    `${third.status}, ${c3.calls.length} checker and `
      + `${w3.calls.length} writer calls`);
    if (second.status === "accepted") {
      const colour = second.guidelines.general.find((g) =>
        g.id === "rh-colour-0");
      need(second.rounds[0]!.dropped.length === 1 && colour?.sites.length
        === 2 && !colour.sites.includes(weak(study.sites)), "a site the "
        + "checker does not accept is pruned and the guideline is filed "
        + "with the rest", `${second.rounds[0]!.dropped.length} dropped, `
        + `${colour?.sites.length} sites left`);
      need(second.rounds.length === 2, "one round back was used",
        `${second.rounds.length} rounds`);
      const g = marketingLoadFloorGuidelines(tmp, floor);
      need(g.studyHash === study.hash, "the filed set matches the study",
        "hash differs");
      need(marketingFloorGuidelinesInUse(study.sites[0]!.sector, "any",
        tmp, floor).length > 10, "the filed set is read back for a sector",
      "none read");
    }
    return { ok: problems.length === 0, problems, steps,
      writerCalls: w1.calls.length + w2.calls.length,
      checkerCalls: c2.calls.length,
      repairs: [...w1.calls, ...w2.calls, ...c2.calls].filter((p) =>
        /broke the shape/.test(p)).length };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
