// A change of a site ruled not to stand is acted on only by a build
// filed after the ruling whose content differs from every earlier one,
// and a reviewer's pass that names that content.
import { describe, expect, it } from "vitest";
import {
  MARKETING_BUILD_MAKER, MARKETING_BUILD_REVIEWER,
} from "../../../src/marketing";
import { marketingBuildTalk, type MarketingBuildMove } from
  "../../../src/marketing/services/talks-s";
import { buildWorld, only } from "./talk-kit-s";

const H1 = "1".repeat(64);
const H2 = "2".repeat(64);

async function refused(before: string[] = []) {
  const w = await buildWorld();
  for (const h of before) await w.build(h);
  await w.made();
  await w.ask();
  for (let n = 1; n <= 3; n += 1) {
    await w.made();
    await w.ask(`Not yet ${n}.`);
  }
  const t = () => only(w.r, "build-review");
  const move = async (m: MarketingBuildMove, said: string, by?: string,
    stands?: boolean) => {
    const got = await marketingBuildTalk(w.r.ports.store, { ...w.k,
      now: w.env.now(), maker: MARKETING_BUILD_MAKER,
      reviewer: MARKETING_BUILD_REVIEWER }, m, said, by, stands);
    expect(got.ok).toBe(true);
  };
  const { ruler, asker, to } = await t();
  await move("ruled", "The number must be larger.", ruler, false);
  await move("confirmed", "I have the ruling.", asker);
  await move("confirmed", "I have the ruling.", to);
  const pass = async (words: string) => {
    await move("made", "Done.");
    await move("passed", words);
    return (await t()).acted;
  };
  const alarms = async () => {
    const a = await w.r.ports.store.list(w.k.client, "alarm",
      (x) => x.kind === "talk-held" && x.closedAt === undefined);
    return a.ok ? a.records.length : -1;
  };
  return { ...w, pass, alarms };
}

describe("build-review: after a ruling against", () => {
  it("words alone are not the act, and somebody is told", async () => {
    const w = await refused([H1]);
    expect(await w.pass(`Passed ${H1}.`)).toBeUndefined();
    expect(await w.alarms()).toBe(1);
  });
  it("is acted by a new build whose content the pass names", async () => {
    const w = await refused([H1]);
    await w.build(H2);
    expect(await w.pass(`Passed ${H2}.`)).toBeDefined();
  });
  it.each([
    ["the pass names no content", H2, "Passed."],
    ["the content is as before", H1, `Passed ${H1}.`],
    ["the build carries no hash", undefined, "Passed."],
  ])("is not acted where %s", async (_, hash, words) => {
    const w = await refused([H1]);
    await w.build(hash);
    expect(await w.pass(words)).toBeUndefined();
  });
});
