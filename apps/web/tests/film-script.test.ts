import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { JobFilmScript } from "../src/components/client/job-film-script";
import { approveScript, changeScript, scriptCard }
  from "../src/server/data/mine-film";
import { CLIENT, jobWorld, markPaid } from "./job-world";

// 4xa: the website film's script on the job page: read, approved or
// changed in the client's words, on the social script's own screen and
// filed by its own record.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => {
  w = await jobWorld();
  await markPaid(w.kit, w.orderId);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const film = { size: "720p", shots: [{ scene: "a baker lifts a loaf",
  seconds: 4 }] };
const text = "Length: 4 seconds\nShot 1 (4 seconds): a baker lifts a loaf"
  + "\nVoice: none\nOn-screen text: none";

function order(job: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "film-orders-"));
  const at = path.join(dir, CLIENT);
  fs.mkdirSync(path.join(at, "motion"), { recursive: true });
  const file = path.join(at, "order.json");
  fs.writeFileSync(file, JSON.stringify({ jobNumber: job,
    motion: { motion: "film" },
    filmScript: { id: `${job}-hero`, n: 1, text, approved: false } }));
  fs.writeFileSync(path.join(at, "motion", `${job}-hero.script.json`),
    JSON.stringify({ film, costUsd: 0.1 }));
  return { env: { MARKETING_ORDERS_DIR: dir }, file, at };
}
const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const noop = async () => {};

describe("the website film's script", () => {
  it("is shown whole, with no cost, and can be approved", async () => {
    const o = order(w.job);
    const c = await scriptCard(w.owner, CLIENT, w.job, o.env);
    expect(c).toMatchObject({ ok: true, value: { n: 1, text,
      status: "open", canAct: true } });
    if (!c.ok || !c.value) throw new Error("no card");
    const page = renderToStaticMarkup(createElement(JobFilmScript,
      { job: w.job, card: c.value, lang: "en", approve: noop,
        edit: noop }));
    expect(page).toContain("a baker lifts a loaf");
    expect(page).toContain('data-testid="approve-script"');
    expect(page).not.toMatch(/USD|AED|720p/);
    const r = await approveScript(w.owner, CLIENT, w.job, 1, o.env);
    expect(r).toMatchObject({ ok: true });
    expect(read(o.file).filmScript.approved).toBe(true);
    expect(read(path.join(o.at, "motion",
      `${w.job}-hero.approved.json`)).script).toBe(text);
  });
  it("keeps the client's own words for a change", async () => {
    const o = order(w.job);
    const r = await changeScript(w.owner, CLIENT, w.job,
      "Show the shelf instead.", o.env);
    expect(r).toMatchObject({ ok: true });
    expect(read(o.file).filmScript.change).toBe("Show the shelf instead.");
    const c = await scriptCard(w.owner, CLIENT, w.job, o.env);
    expect(c).toMatchObject({ ok: true, value: { status: "changing" } });
    expect(await approveScript(w.owner, CLIENT, w.job, 1, o.env))
      .toMatchObject({ ok: false });
  });
  it("gives a member the words, never an approval", () => {
    const page = renderToStaticMarkup(createElement(JobFilmScript,
      { job: w.job, lang: "en", approve: noop, edit: noop, card: { n: 1,
        text, status: "open", canAct: false } }));
    expect(page).toContain("a baker lifts a loaf");
    expect(page).not.toContain("<form");
    expect(page).not.toContain("Approved");
  });
  it("shows nothing on an order with no film script", async () => {
    const c = await scriptCard(w.owner, CLIENT, w.job, {});
    expect(c).toMatchObject({ ok: true, value: null });
  });
});
