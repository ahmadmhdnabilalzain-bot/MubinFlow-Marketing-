// A film of `site_check` killed between its send and the job's id: the
// team gets one row, "stop" buys nothing, go-on buys one more, and no
// death at any write buys twice. The studio is a stand-in.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { releasePaid } from "../../../tools/lib/paid-call.mjs";
import { runnerSteps } from "../src/runner-steps";
import { CLIENT, freshDb, hand, host } from "./kit";

const RUN = path.join(import.meta.dirname, "site-film-run.mjs");

/** A world of its own: its jobs folder, its sends, its team. */
async function world() {
  const work = fs.realpathSync(fs.mkdtempSync(
    path.join(os.tmpdir(), "site-film-")));
  const env = { ...process.env, MF_JOBS_ROOT: path.join(work, "jobs"),
    MARKETING_PAID_JOBS: path.join(work, "jobs", ".paid-jobs") };
  // a clock that moves: two answers are never of the same instant
  const h = await host(await freshDb(), { now: hand(undefined, 1000) });
  const film = (at = 0, mode = "") => {
    fs.rmSync(path.join(work, "out.json"), { force: true });
    const r = spawnSync(process.execPath, ["--import", "tsx", RUN, work,
      String(at), mode], { env, encoding: "utf8" });
    if (r.signal === "SIGKILL") return undefined;
    if (r.status !== 0) throw new Error(r.stderr);
    return JSON.parse(fs.readFileSync(path.join(work, "out.json"), "utf8")
    ) as { ok: boolean; message: string; writes: number };
  };
  const posts = () => fs.existsSync(path.join(work, "posts"))
    ? fs.statSync(path.join(work, "posts")).size : 0;
  /** The runner's pass, then the team's open rows. */
  const rows = async () => {
    const step = runnerSteps(h, {}, "runner")
      .find((s) => s.id === "job-rows")!;
    const before = process.env["MF_JOBS_ROOT"];
    const paid = process.env["MARKETING_PAID_JOBS"];
    process.env["MF_JOBS_ROOT"] = env.MF_JOBS_ROOT;
    process.env["MARKETING_PAID_JOBS"] = env.MARKETING_PAID_JOBS;
    try { await step.run(); await step.run(); } finally {
      if (before === undefined) delete process.env["MF_JOBS_ROOT"];
      else process.env["MF_JOBS_ROOT"] = before;
      if (paid === undefined) delete process.env["MARKETING_PAID_JOBS"];
      else process.env["MARKETING_PAID_JOBS"] = paid;
    }
    const got = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.kind === "talk-held" && !a.closedAt);
    if (!got.ok) throw new Error(got.message);
    return got.records.map((r) => r.record);
  };
  const answer = (subject: string, words: string, more: object) =>
    marketingAnswerAlarm(h.ports.store, CLIENT, "talk-held", subject,
      h.time.iso(), "account-manager",
      { kind: "action", words, ...more });
  return { work, env, h, film, posts, rows, answer };
}

const TOLD = /we can't tell whether this film/i;
const GO = ["Look done: buy it once more.", { goOn: true }] as const;
const NO = ["Do not buy it yet.",
  { kind: "reason", reply: { do: "stop" } }] as const;

/** From a death to the film: stop buys nothing, go-on buys one. */
async function toTheFilm(w: Awaited<ReturnType<typeof world>>,
  at: string, most = 1) {
  const next = w.film();
  const sent = w.posts();
  expect(sent, at).toBeLessThanOrEqual(most);
  if (next!.ok) return;
  const [row, ...others] = await w.rows();
  expect(others, at).toEqual([]);
  expect(row?.figures, at).toMatch(TOLD);
  expect(row?.figures, at).toContain("the home page of the preview");
  await w.answer(row!.subject, ...NO);
  await w.rows();
  expect(w.film()?.ok, at).toBe(false);
  expect(w.posts(), at).toBe(sent);
  expect((await w.answer(row!.subject, ...GO)).ok, at).toBe(true);
  expect(await w.rows(), at).toEqual([]);
  expect(w.film()?.ok, at).toBe(true);
  expect(w.posts(), at).toBe(sent + 1);
  expect(w.film()?.ok, at).toBe(true);
  expect(w.posts(), at).toBe(sent + 1);
}

describe("a site film killed on its way", () => {
  it("every write: one row, and never a second buy", async () => {
    let kills = 0;
    for (let n = 1; n < 80; n += 1) {
      const w = await world();
      const first = w.film(n);
      if (first) { await w.h.close(); break; }
      kills += 1;
      await toTheFilm(w, `killed at write ${n}`);
      await w.h.close();
    }
    expect(kills).toBeGreaterThan(10);
  }, 600_000);

  it("every write of the go-on's own run: still one buy an answer",
    async () => {
      let kills = 0;
      for (let n = 1; n < 80; n += 1) {
        const w = await world();
        w.film(0, "no-answer");
        const [row] = await w.rows();
        await w.answer(row!.subject, ...GO);
        await w.rows();
        const first = w.film(n);
        if (first) { await w.h.close(); break; }
        kills += 1;
        await toTheFilm(w, `go-on killed at write ${n}`, 2);
        await w.h.close();
      }
      expect(kills).toBeGreaterThan(10);
    }, 600_000);

  it("a send with no answer asks the team at once", async () => {
    const w = await world();
    expect(w.film(0, "no-answer")?.ok).toBe(false);
    const [row] = await w.rows();
    expect(row?.figures).toMatch(TOLD);
    await w.h.close();
  }, 60_000);

  it("the go-on's send lost too: asked again, bought by neither the old "
    + "answer nor itself", async () => {
    const w = await world();
    w.film(0, "no-answer");
    const [row] = await w.rows();
    await w.answer(row!.subject, ...GO);
    // a runner that died after the release, before the row left the list
    const dir = w.env.MARKETING_PAID_JOBS;
    const key = fs.readdirSync(dir).find((n) => n.endsWith(".json"))!;
    const got = await w.h.ports.store.get(CLIENT, "alarm",
      `talk-held/${row!.subject}`);
    releasePaid(`paid:${key.slice(0, -5)}`, dir,
      got.ok ? got.record.answer!.at : "");
    expect(w.film(0, "no-answer")?.ok).toBe(false);
    expect(w.posts()).toBe(2);
    await w.rows();
    w.film();
    expect(w.posts()).toBe(2);
    const [again] = await w.rows();
    expect(again?.figures).toMatch(TOLD);
    expect((await w.answer(again!.subject, ...GO)).ok).toBe(true);
    await w.rows();
    expect(w.film()?.ok).toBe(true);
    expect(w.posts()).toBe(3);
    await w.h.close();
  }, 120_000);
});
