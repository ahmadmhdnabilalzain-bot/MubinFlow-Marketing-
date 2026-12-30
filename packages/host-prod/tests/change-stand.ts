// Stand-in maker, judge and flow of the change round: every send counted.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";

export type Stand = ReturnType<typeof stand>;

/** The owner's judging hold, lifted for the stand-in judges. */
function liftHold() {
  const hold = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "hold-")),
    "hold.json");
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env["MF_JUDGING_HOLD_FILE"] = hold;
  delete process.env["MF_JUDGED_RUNS_FILE"];
}

export function stand() {
  liftHold();
  const n = { made: [] as string[], judged: 0, picked: 0,
    drawn: [] as string[], pictureJudged: 0 };
  const say = { pick: { asks: "words" } as object, picture: "approved",
    maker: "ok" as "ok" | "silent" | "hushed" | "throws" | "refuses",
    flow: "files" as "files" | "refuses",
    judge: "pass" as "pass" | "refuse" | "once" | "silent" };
  const maker = async (c: { file: string; differences: string }) => {
    n.made.push(c.differences);
    if (say.maker === "throws") throw new Error("the maker broke");
    // as the production maker throws a silent seat (make-host.mjs)
    if (say.maker === "hushed") {
      throw noAnswer("web-developer: the seat gave no answer");
    }
    if (say.maker === "refuses") {
      return { ok: false, code: "render-refused", message: "I cannot" };
    }
    if (say.maker === "silent") {
      return { ok: false, code: "not-connected", message: "no answer" };
    }
    const dir = path.join(path.dirname(c.file), "site");
    const shown = fs.existsSync(path.join(path.dirname(c.file), "pics"))
      ? pictureOn(c.file, dir) : "";
    fs.writeFileSync(path.join(dir, "index.html"),
      `<h1>Demo Bakery ${n.made.length}</h1>${shown}`);
    const { loadFixture } = await import(
      "../../contract/tests/marketing-fixture");
    const f = loadFixture("website-build");
    return { records: [{ artifact: "website-build", kind: "make",
      by: "web-developer", buildDir: "site",
      finished: `2026-12-07T1${n.made.length}:00:00Z` }],
    doc: { envelope: { ...f["envelope"] as object, version: 2,
      builtFrom: [{ artifact: "client-brief", version: 1 }] },
    body: f["body"] } };
  };
  const ask = async (a: { step: string }) => {
    if (a.step === "change-picture") {
      n.picked += 1;
      return { text: JSON.stringify(say.pick) };
    }
    n.judged += 1;
    if (say.judge === "silent") return { text: "" };
    const pass = say.judge === "pass" || (say.judge === "once"
      && n.judged > 1);
    return { text: JSON.stringify({ pass,
      words: pass ? "The change is on the page."
        : "The headline is still small." }) };
  };
  const draw = async (c: { file: string;
    remake: { points: string[] } }) => {
    n.drawn.push(c.remake.points.join("\n"));
    const png = path.join(path.dirname(c.file), "pics",
      `new-${n.drawn.length}.png`);
    fs.writeFileSync(png, `new picture ${n.drawn.length}`);
    return { records: [{ artifact: HERO, kind: "make", by: "drawer",
      files: [png], orderFileVersion: 1 }] };
  };
  const judge = async () => {
    n.pictureJudged += 1;
    return { text: `VERDICT: ${say.picture}\n- the light is flat\n`,
      model: "claude-test", costUsd: 0 };
  };
  const flow = { main: async (a: string[]) => {
    if (say.flow === "refuses") {
      process.exitCode = 1;
      return;
    }
    const [, file, rec] = a as [string, string, string];
    const o = JSON.parse(fs.readFileSync(file, "utf8"));
    o.records.push(JSON.parse(fs.readFileSync(rec, "utf8")));
    fs.writeFileSync(file, JSON.stringify(o));
  } };
  const makers = { "website-build": maker,
    "website-concept-pictures": draw, "picture-judge": { ask: judge,
      loopCfg: { reviewHold: { held: false } } },
    "change-round": { ask, walk: async () => [] } };
  return { n, say, makers, flow };
}

export const HERO = "website-concept-pictures";

/** The newest hero picture copied into the site, as the builder does. */
export function pictureOn(file: string, dir: string): string {
  const order = JSON.parse(fs.readFileSync(file, "utf8"));
  const rec = order.records.findLast((r: { artifact: string;
    kind: string }) => r.artifact === HERO && r.kind === "make");
  fs.copyFileSync(rec.files[0], path.join(dir, "hero.png"));
  return `<img src="hero.png" alt="Bread on a table">`;
}

/** A site that shows one picture: ours and on record, or not. */
export function withPicture(file: string, ours = true): void {
  const pics = path.join(path.dirname(file), "pics");
  fs.mkdirSync(pics, { recursive: true });
  fs.mkdirSync(path.join(path.dirname(file), "docs"), { recursive: true });
  const png = path.join(pics, "first.png");
  const other = path.join(pics, "other.png");
  fs.writeFileSync(png, "first picture");
  fs.writeFileSync(other, "another picture");
  const order = JSON.parse(fs.readFileSync(file, "utf8"));
  order.records.unshift({ artifact: HERO, kind: "make", round: 1,
    files: [ours ? png : other] });
  order.signed.unshift(HERO);
  fs.writeFileSync(file, JSON.stringify(order));
  const site = path.join(path.dirname(file), "site");
  fs.copyFileSync(png, path.join(site, "hero.png"));
  fs.writeFileSync(path.join(site, "index.html"),
    `<h1>Demo</h1><img src="hero.png" alt="Bread on a table">`);
}
