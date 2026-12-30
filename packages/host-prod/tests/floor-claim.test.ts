// A floor go-on's run is claimed by a living holder: a later pass leaves a
// live run alone, and takes a dead one once. Two real processes.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { floorAnswered } from "../src/floor-go-on";
import { fileHost, ROW } from "./floor-claim-kit";

const KIT = path.join(import.meta.dirname, "floor-claim-kit.ts");

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "claim-"));
  const file = path.join(dir, "alarm.json");
  fs.writeFileSync(file, JSON.stringify({ version: 1, record: {
    figures: "held", raisedAt: "2026-12-07T09:00:00.000Z",
    answer: { by: "account-manager", at: "2026-12-07T09:00:00.000Z",
      kind: "action", words: "Go on." } } }));
  fs.writeFileSync(path.join(dir, "held.json"),
    JSON.stringify([{ matter: "floor-guide/x" }]));
  const runs: string[] = [];
  // the run that ends the talk: its row leaves the list
  const good = async (args: string[]) => {
    runs.push(args[0]!);
    if (args[0] === "--job") {
      fs.writeFileSync(path.join(dir, "held.json"), "[]");
    }
    return { code: 0, out: "" };
  };
  const record = () => JSON.parse(fs.readFileSync(file, "utf8")).record;
  const pass = () => floorAnswered(fileHost(file), ROW(dir), good);
  return { dir, file, runs, record, pass };
}

const children: (() => Promise<unknown>)[] = [];
// a failed check must not leave a process of this file behind
afterEach(async () => {
  for (const kill of children.splice(0)) await kill();
});

async function live(w: ReturnType<typeof world>) {
  const began = path.join(w.dir, `began-${children.length}-${
    Math.random().toString(36).slice(2)}`);
  const child = spawn(process.execPath, ["--import", "tsx", KIT, w.file,
    w.dir, began], { stdio: ["ignore", "ignore", "inherit"] });
  const gone = new Promise((done) => child.once("exit", done));
  const kill = async () => { child.kill("SIGKILL"); await gone; };
  children.push(kill);
  for (let i = 0; i < 600 && !fs.existsSync(began); i += 1) {
    await new Promise((done) => setTimeout(done, 100));
  }
  expect(fs.existsSync(began)).toBe(true);
  return { kill };
}

it("leaves a live run alone, and takes a dead one once", async () => {
  const w = world();
  const other = await live(w);
  await w.pass();
  await w.pass();
  expect(w.runs).toEqual([]);
  expect([w.record().closedAt, w.record().answer.words])
    .toEqual([undefined, "Go on."]);
  await other.kill();
  await w.pass();
  await w.pass();
  expect(w.runs).toEqual(["--rehearse", "--job"]);
  expect(w.record().closedAt).toBeDefined();
}, 120_000);

it("asks a person again where the run died twice", async () => {
  const w = world();
  await (await live(w)).kill();
  await (await live(w)).kill();
  await w.pass();
  expect(w.runs).toEqual([]);
  expect([w.record().closedAt, w.record().answer]).toEqual(
    [undefined, undefined]);
}, 120_000);
