// The new build of a change goes through the flow's own `build` gate, no
// stand-in: what the gate takes is filed, what it refuses is not, and the
// round stays open.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { changeWorld, CHANGE_CLIENT, JOB } from "./change-kit";
import { stand } from "./change-stand";

const REPO = path.resolve(import.meta.dirname, "../../..");
const mod = async (f: string) => import(new URL(`../../../tools/${f}`,
  import.meta.url).href) as Promise<Record<string, (...a: never[]) => never>>;
const SIGNED = "website-copy,website-visuals,website-design,"
  + "measurement-plan,website-brief,website-motion-choice";

/** A paid client order whose first build the real gate took. */
async function realOrder() {
  process.env["SEO_GEO_VITALS"] = "off";
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gate-"));
  const file = path.join(tmp, "order.json");
  const seo = await mod("lib/seo-geo-fixture.mjs");
  const { addLive3d } = await mod("lib/rich-media-fixture.mjs");
  const { signedIntake } = await mod("lib/intake-testkit.mjs");
  const intake = path.join(tmp, "intake.json");
  fs.writeFileSync(intake, JSON.stringify(signedIntake!()));
  const run = (args: string[]) => spawnSync(process.execPath,
    ["--import", "tsx", path.join(REPO, "tools/visual-flow.mjs"), ...args],
    { cwd: REPO, encoding: "utf8" });
  run(["init", file, "--signed", SIGNED, "--job", "client", "--intake",
    intake]);
  const site = seo.writeSite!(seo.goodFiles!(seo.today!() as never) as
    never) as unknown as string;
  addLive3d!(file as never, site as never);
  const order = JSON.parse(fs.readFileSync(file, "utf8"));
  fs.writeFileSync(file, JSON.stringify({ ...order, client: CHANGE_CLIENT,
    jobNumber: JOB, payments: [{ order: order.orderId, paid: true }] }));
  const rec = { role: "web-developer", kind: "make",
    buildDir: path.relative(tmp, site), origin: "https://example.test",
    finished: "2026-12-07T08:00:00Z" };
  fs.writeFileSync(path.join(tmp, "rec.json"), JSON.stringify(rec));
  const out = run(["build", file, path.join(tmp, "rec.json")]).stdout;
  expect(out).toContain("RECORDED website-build");
  // the client confirmed the page read back to them, before any build
  const { confirmedReadBack } = await mod("lib/readback-testkit.mjs");
  confirmedReadBack!(file as never);
  return { file, site, rec };
}

async function round(breaks: boolean) {
  const o = await realOrder();
  const s = stand();
  const made: string[] = [];
  const maker = async (c: { differences: string }) => {
    made.push(c.differences);
    const page = path.join(o.site, "index.html");
    fs.writeFileSync(page, fs.readFileSync(page, "utf8")
      .replace("</body>", `<p>Change ${made.length}.</p></body>`));
    if (breaks) {
      fs.writeFileSync(path.join(o.site, "robots.txt"),
        "User-agent: *\nDisallow: /\n");
    }
    return { records: [{ ...o.rec,
      finished: `2026-12-07T1${made.length}:00:00Z` }] };
  };
  // no stub flow: the port's own `tools.flow`
  const w = await changeWorld({ ...s.makers, "website-build": maker },
    undefined, true, o.file);
  await w.ask("Make the headline larger.");
  for (let i = 0; i < 3; i += 1) await w.tick();
  const builds = w.order().records.filter((r: { artifact: string }) =>
    r.artifact === "website-build").length;
  return { w, s, made, builds, site: o.site,
    done: (await w.rounds())[0]!.done,
    rows: w.held() as { matter: string; why: string }[] };
}

describe("the change's build at the real gate", () => {
  it("is filed by the flow and the round closes", async () => {
    const r = await round(false);
    // (later steps may hold for their own reasons; none is the change's)
    const mine = r.rows.map((x) => x.matter).filter((m) =>
      /^(change-|build-review)/.test(m));
    expect({ done: r.done, builds: r.builds, mine })
      .toEqual({ done: true, builds: 2, mine: [] });
    expect(r.s.n.judged).toBe(1);
  }, 180_000);

  it("refused by the flow is never judged, filed or closed", async () => {
    const r = await round(true);
    expect([r.done, r.builds, r.s.n.judged]).toEqual([false, 1, 0]);
    expect(r.rows.map((x) => x.matter)).toEqual(["build-review/1"]);
    expect(r.rows[0]!.why).toContain("refused by the flow");
    expect(fs.readFileSync(path.join(r.site, "robots.txt"), "utf8"))
      .not.toContain("Disallow: /\n");
  }, 180_000);
});
