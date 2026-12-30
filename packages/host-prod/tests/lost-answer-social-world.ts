// A paid content order on the production host's social job, with the
// real order seams, picture maker and paid door. The writer and the judge
// are stand-ins; the paid server is a fake behind `fetch`.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { vi } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { JOBS, recordSocialAct, socialOrderJobs,
  type SocialPiece } from "@payroll/marketing-worker-service";
import { jobsEnv } from "../src/runner-steps";
import { socialActRecords } from "../src/social-ports";
import { CLIENT } from "./kit";
import { fakePaid } from "./lost-answer-kit";
import { pay, world } from "./social-world";

const repo = path.resolve(import.meta.dirname, "../../..");
const tool = (f: string) => import(pathToFileURL(
  path.join(repo, "tools/lib", f)).href);
const job = JOBS.find((j) => j.id === "social-order")!;

/** The seat that words and reads a picture's prompt, leaving the usage
 * line a render names. */
async function pictureSeat(jobs: () => string) {
  const { emptyReview, withFixed } = await tool("gen-loop-testkit.mjs");
  const { standInReading } = await tool("prompt-write.mjs");
  const { jobDir } = await tool("usage.mjs");
  return (name: string) => async (c: { step: string; task: string;
    model: string }) => {
    const dir = jobDir(jobs(), name);
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, "usage.jsonl"), `${JSON.stringify({
      outcome: "ok", delivered: true, step: `social-picture-${c.step}`,
      pool: { segments: [{ id: "x" }], guides: { opened: [{ file: "g" }] } },
      callId: `call-${c.step}` })}\n`);
    const text = c.step === "review" ? JSON.stringify({
      ...JSON.parse((await emptyReview(c)).text), followed: JSON.parse(
        standInReading({ draft: "", maker: "nano_banana_3" }).text)
        .followed }) : withFixed(c.task, "A loaf on a marble counter");
    return { text, model: c.model, callId: `call-${c.step}`, costUsd: 0 };
  };
}

/** A one-video month's doors: every film step a stand-in but the shot,
 * which is the real door over the fake paid server. */
async function filmDoors(jobs: string, http: unknown) {
  const { fakePorts, SPOKEN } = await tool("genfilm-fakes.mjs");
  const { genFilmPorts } = await tool("social-genfilm-ports.mjs");
  const { config } = await tool("gen-loop-testkit.mjs");
  const { madeBytes } = await tool("paid-kill-fal.mjs");
  const seat = await pictureSeat(() => jobs);
  const name = "INT-social-film";
  return { write: async (_b: unknown, days: string[]) => days.map((day) =>
    ({ kind: "reel", platform: "instagram", day, film: SPOKEN,
      picture: "Loaves on marble", caption: { en: "Bread by 3 pm." } })),
    describe: async () => ({ text: "WRITTEN DESCRIPTION" }),
    genPorts: async (_c: string, o: string, dir: string) => {
      const real = await genFilmPorts({ job: jobOf(o), jobsRoot: jobs, dir,
        brief: {}, via: "direct", http, config: config(false),
        ask: seat(name) });
      // the voice is a whole sound file: the shot door reads its bytes
      const speech = async () => ({ bytes: madeBytes(1, "mp3"),
        costUsd: 0.0016 });
      return { ...fakePorts([]), speech, shot: real.shot };
    } };
}

const jobOf = (o: string) => `INT-social-${o.toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")}`;

async function seamsAt(base: string, jobs: string, film?:
  Awaited<ReturnType<typeof filmDoors>>, returned = false) {
  await tool("gate-testkit.mjs");
  const { socialSeams } = await tool("social-order-seams.mjs");
  const { pictureOrStandIn } = await tool("social-pictures.mjs");
  const { config } = await tool("gen-loop-testkit.mjs");
  const { SEAT_YES } = await tool("seat-yes.mjs");
  const { standInTalk } = await tool("social-talk-standin.mjs");
  const { standInArabic } = await tool("social-arabic.mjs");
  const { standInBriefSeats } =
    await tool("social-video-brief-standin.mjs");
  const seat = await pictureSeat(() => jobs);
  const post = (day: string, i: number): SocialPiece => ({ kind: "post",
    platform: "instagram", day, hashtags: ["#bakery", "#Dubai",
      "#DemoBakery"], picture: `Loaf ${i + 1} on marble`,
    caption: { en: "We bring freshly baked goodness your way.",
      ar: "" } }) as unknown as SocialPiece;
  // `returned`: the judge sends the first post back once, and the writer
  // answers with another picture
  let asked = 0;
  const judge = async () => returned && (asked += 1) === 1
    ? { ok: false, reasons: ["show another loaf"] } : SEAT_YES;
  // a video's writer keeps the words and scenes and moves the look (4xa)
  const mended = async (_b: unknown, p: { film?: { speaker: {
    look: string } } }) => returned && p.film ? { ...p, film: { ...p.film,
      speaker: { ...p.film.speaker, look:
        `${p.film.speaker.look}, warmer` } } } : p;
  return socialSeams({ talkAsk: standInTalk, arabicGate: standInArabic,
    ...(film ? { describe: film.describe, genPorts: film.genPorts,
      catalogue: "CAT" } : {}),
    agents: { ...standInBriefSeats,
      write: film?.write ?? (async (_b: unknown, days: string[]) =>
        days.map(post)),
      seat: judge, repair: mended,
      revise: async (_b: unknown, p: object) => p },
    base, platform: "instagram", jobsRoot: jobs, standIns: false,
    pictures: (a: { job: string }) => pictureOrStandIn({ ...a,
      planCheck: undefined, ask: seat(a.job), config: config(false),
      look: async () => ({ ok: true }),
      read: async () => ({ people: false, under21: false, why: "" }) }),
    briefOf: async () => ({ languages: ["en"], business: "Demo Bakery",
      sector: "bakery", offer: "bread ready by 3 pm", goals: "orders",
      tone: "warm" }),
    job: jobOf });
}

export async function socialWorld(lose: number[], video = false,
  returned = false) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lost-social-"));
  const jobs = path.join(root, "jobs");
  Object.assign(process.env, { MF_JOBS_ROOT: jobs, FAL_KEY: "stand-in",
    MARKETING_SERVICE_FOLDER: path.join(root, "svc") });
  delete process.env["MARKETING_PAID_JOBS"];
  const paid = await fakePaid(root, lose);
  vi.stubGlobal("fetch", async (url: unknown, o: { method?: string } = {}) => {
    const g = await paid.http({ url: String(url), method: o.method ?? "GET" });
    return new Response(g.body, { status: g.status, headers: g.headers });
  });
  const w = await world();
  // what a process holds of the order: built anew after a restart
  const build = async () => {
    const film = video ? await filmDoors(jobs, paid.http) : undefined;
    const seams = await seamsAt(path.join(root, "pieces"), jobs, film,
      returned);
    const env = jobsEnv(w.h, { env: {}, social: seams }, "w");
    // two still posts stand for the month: no film or slides
    const social = env.ports.socialOrders!;
    const facts = social.facts;
    social.facts = async (c, o) => ({ ...await facts(c, o),
      count: video ? 1 : 2,
      perPeriod: video ? { cinematic: 1 } : { static: 2 } });
    return env;
  };
  await pay(w.h, w.s, w.order);
  let env = await build();
  const restart = async () => { env = await build(); };
  let at = Date.now();
  const ran: unknown[] = [];
  const tick = async () => {
    at += 3_600_000;
    ran.push(...await socialOrderJobs(env as never, job, CLIENT,
      new Date(at).toISOString(), "Asia/Dubai"));
  };
  const alarms = async () => {
    const l = await w.h.ports.store.list(CLIENT, "alarm");
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  const answer = (subject: string, more: object = { goOn: true }) =>
    marketingAnswerAlarm(w.h.ports.store, CLIENT, "talk-held", subject,
      new Date(at).toISOString(), "account-manager",
      { kind: "action", words: "Buy it once more.", ...more });
  return { ...w, root, paid, tick, alarms, answer, ran, restart,
    record: async () => JSON.parse(String((await w.h.db.query("select value "
      + "from host_kv where area = 'svc/social-order'")).rows[0]!.value)) as {
      pieces: { id: string; standIn: boolean; status: string }[] },
    paidRows: async () => (await alarms()).filter((x) =>
      x.subject.includes("paid:") && x.closedAt === undefined),
    delivered: async () => (await w.h.db.query("select key from host_kv "
      + "where area = 'svc/social-delivery'")).rows.length,
    approve: (piece: string, kind: "approve" | "script-approve" = "approve") =>
      recordSocialAct(socialActRecords(w.h), CLIENT, w.order,
      { piece, kind },
      new Date(at).toISOString()) };
}
