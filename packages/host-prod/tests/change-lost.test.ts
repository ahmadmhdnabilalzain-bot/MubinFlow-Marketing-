// A death while the site is kept, or one failed write of a client line,
// loses neither the site nor the line.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { changeWorld, CHANGE_CLIENT } from "./change-kit";
import { stand, withPicture } from "./change-stand";

async function held() {
  const s = stand();
  const w = await changeWorld(s.makers, s.flow);
  s.say.judge = "refuse";
  await w.ask("Make the headline larger.");
  return { s, w };
}

async function settle(w: Awaited<ReturnType<typeof changeWorld>>) {
  const l = await w.s.list(CHANGE_CLIENT, "alarm", (a) => !a.closedAt
    && a.subject.includes("build-review/1"));
  if (!l.ok || !l.records[0]) throw new Error("no alarm");
  await marketingAnswerAlarm(w.s, CHANGE_CLIENT, "talk-held",
    l.records[0].record.subject, w.h.time.iso(), "account-manager",
    { kind: "action", words: "Agreed.", settled: true });
  for (let i = 0; i < 6; i += 1) await w.tick();
}

const said = async (w: Awaited<ReturnType<typeof changeWorld>>,
  like: string) => (await w.h.db.query("select value from host_kv where "
  + `area = 'svc/client-message' and key like '%${like}%'`)).rows.length;

describe("nothing is lost to one failure", () => {
  it("a copy of the site cut half way is made again", async () => {
    const { w } = await held();
    const site = path.join(path.dirname(w.file), "site");
    fs.writeFileSync(path.join(site, "hero.png"), "a picture");
    const real = fs.cpSync;
    const cut = vi.spyOn(fs, "cpSync").mockImplementationOnce((from, to) => {
      fs.mkdirSync(String(to), { recursive: true });
      real(path.join(String(from), "hero.png"),
        path.join(String(to), "hero.png"));
      throw new Error("the process died");
    });
    await w.tick().catch(() => undefined);
    cut.mockRestore();
    for (let i = 0; i < 3; i += 1) await w.tick();
    await settle(w);
    expect(fs.readdirSync(site).sort()).toEqual(["hero.png", "index.html"]);
    expect(fs.readFileSync(path.join(site, "index.html"), "utf8"))
      .toContain("Fresh bread.");
  }, 120_000);

  it("a kept copy that is not whole restores nothing", async () => {
    const { w } = await held();
    await w.tick();
    const dir = path.dirname(w.file);
    fs.rmSync(path.join(dir, "change-before-1", "index.html"));
    await settle(w);
    expect((await w.rounds())[0]!.done).toBe(false);
    expect(fs.existsSync(path.join(dir, "site", "index.html"))).toBe(true);
    expect(w.held()[0]!.why).toContain("not whole");
  }, 120_000);

  it.each(["settled", "picture"])(
    "one failed write of the %s line: told later", async (which) => {
      const s = stand();
      s.say.judge = "refuse";
      s.say.pick = { asks: "unclear" };
      const w = await changeWorld(s.makers, s.flow);
      if (which === "picture") withPicture(w.file);
      await w.ask("I would like a different picture.");
      const real = w.h.db.query.bind(w.h.db);
      let failed = 0;
      const like = which === "settled" ? "/settled/" : "/waiting/change";
      w.h.db.query = async (q: string, p?: unknown[]) => {
        if (!failed && q.startsWith("insert")
          && JSON.stringify(p).includes(like)) {
          failed += 1;
          throw new Error("down");
        }
        return real(q, p as never);
      };
      await w.tick().catch(() => undefined);
      if (which === "settled") await settle(w).catch(() => undefined);
      for (let i = 0; i < 10; i += 1) await w.tick();
      expect(failed).toBe(1);
      expect(await said(w, like)).toBe(1);
    }, 120_000);
});
