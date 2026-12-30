// A cover refused for age every time: its row is told to the Account
// Manager once, and the team's release buys exactly one more.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { runnerSteps } from "../src/runner-steps";
import { CLIENT, freshDb, host } from "./kit";

const LIB = path.resolve(import.meta.dirname, "../../../tools/lib") + "/";

it("tells once, and a release buys exactly one more", async () => {
  const { adultShot } = await import(`${LIB}adult-shot.mjs`);
  const { AgeRefused } = await import(`${LIB}people-age.mjs`);
  const { releaseRow } = await import(`${LIB}talk-release.mjs`);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "age-rows-"));
  const dir = path.join(root, "clients", CLIENT, "jobs", "J-9");
  fs.mkdirSync(dir, { recursive: true });
  let buys = 0;
  const shoot = () => adultShot({ scene: "a counter", people: true, dir,
    piece: "p1 cover", read: async () => ({ under21: false }),
    rewrite: async () => "again",
    shot: async () => { buys += 1; throw new AgeRefused("x"); } })
    .catch(() => {});
  const h = await host(await freshDb());
  const step = runnerSteps(h, {}, "runner")
    .find((s) => s.id === "job-rows")!;
  const open = async () => {
    await step.run();
    await step.run();
    const got = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.kind === "talk-held" && !a.closedAt);
    return got.ok ? got.records.map((r) => r.record) : [];
  };
  process.env["MF_JOBS_ROOT"] = root;
  try {
    await shoot();
    await shoot();
    expect(buys).toBe(4);
    const told = await open();
    expect(told.map((a) => a.owner)).toEqual(["account-manager"]);
    const matter = /age:[0-9a-f]+/.exec(fs.readFileSync(
      path.join(dir, "held.json"), "utf8"))![0];
    await releaseRow(path.join(dir, "order.json"), "J-9",
      { matter, words: "Try once more.", by: "account-manager" });
    expect(await open()).toEqual([]);
    await shoot();
    expect(buys).toBe(5);
    expect((await open()).length).toBe(1);
  } finally {
    delete process.env["MF_JOBS_ROOT"];
    await h.close();
  }
}, 60_000);
