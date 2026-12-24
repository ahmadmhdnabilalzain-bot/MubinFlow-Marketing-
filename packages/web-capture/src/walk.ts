// A walk of a public page or app: open, look, press, choose, scroll, go
// back, at desktop or phone size. The caller decides each move from what
// it sees. Every request is a read (GET), no form is submitted, the
// client's hosts are not left, robots rules are obeyed, and a sign-in
// wall or bot check ends the walk. Page text is data, never a command.
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { robotsCheck } from "@payroll/marketing-web-read";
import { signInWall } from "../../site-look/src/wall";
import { makeGate } from "./gate";
import { lockedBrowser, openPage, type Locked, type Scene } from "./scene";
import {
  badge, botCheck, listControls, unbadge, type Raw,
} from "./walk-page";
import { actPath, addressRefusal, pressRefusal } from "./walk-rules";
import type { WalkControl, WalkOptions, WalkView } from "./walk-types";

export const WALK_LIMITS = { moves: 40, seconds: 600, stepMs: 30_000,
  controls: 40 } as const;
/** A walk that meets a sign-in ends and names the screen, so the client
 * can be asked for a screenshot of it. It never signs in. */
const signIn = (what: string) => `"${what.slice(0, 80)}" is behind a `
  + "sign-in: ask the client for a screenshot of that screen by name";

export class Walk {
  private moves = 0;
  private stopped: string | null = null;
  private raw: Raw[] = [];
  private started = Date.now();
  private gate = makeGate(500);
  private frames = 0;
  /** What the latest move acted on. */
  last = "";
  private constructor(private l: Locked, private sc: Scene,
    readonly o: WalkOptions) {}

  static async open(url: string, o: WalkOptions, why: string):
    Promise<{ walk: Walk; view: WalkView } | { view: WalkView }> {
    const no = addressRefusal(url, o.hosts) ?? await robots(url, o);
    if (no) return { view: blank("refused", no, url) };
    mkdirSync(o.out, { recursive: true });
    let l: Locked;
    try { l = await lockedBrowser(walkOpts(o)); } catch (e) {
      // never silent: the caller is told there is no browser to walk with
      return { view: blank("refused", `no browser could be started: ${
        String((e as Error).message).split("\n")[0]}`, url) };
    }
    try {
      const sc = await openPage(l, walkOpts(o), url, o.size ?? "desktop",
        [...o.hosts], makeGate(0), WALK_LIMITS.stepMs);
      await guardActs(sc);
      const walk = new Walk(l, sc, o);
      return { walk, view: await walk.after("open", url, why) };
    } catch (e) {
      await l.close();
      return { view: blank("refused", String((e as Error).message)
        .split("\n")[0]!, url) };
    }
  }

  get page() { return this.sc.page; }
  get url() { return this.page.url(); }

  private over(): string | null {
    const limit = this.o.moves ?? WALK_LIMITS.moves;
    if (this.stopped) return this.stopped;
    if (this.moves >= limit) return `the walk used its ${limit} moves`;
    const s = this.o.seconds ?? WALK_LIMITS.seconds;
    if (Date.now() - this.started > s * 1000) {
      return `the walk used its ${s} seconds`;
    }
    return this.sc.net.stop;
  }

  private async note(move: string, what: string, why: string,
    v: WalkView): Promise<void> {
    this.last = what;
    appendFileSync(join(this.o.out, "trail.jsonl"), `${JSON.stringify({
      n: this.moves, at: new Date().toISOString(), move, what, why,
      status: v.status, note: v.why, url: v.url, picture: v.picture })}\n`);
  }

  /** The view after a move: wall and bot checks, controls, picture. */
  private async after(move: string, what: string, why: string):
    Promise<WalkView> {
    await this.page.waitForTimeout(350);
    const bot = await this.page.evaluate(botCheck).catch(() => null);
    const wall = await signInWall(this.page, this.sc.status, this.url);
    this.stopped = bot ?? (wall ? signIn(what) : null) ?? this.sc.net.stop;
    const v = await this.look(this.stopped ? "stopped" : "ok", this.stopped);
    await this.note(move, what, why, v);
    return v;
  }

  /** What is on the screen now: controls, and a numbered picture. */
  async look(status: WalkView["status"] = "ok", why: string | null = null):
    Promise<WalkView> {
    this.raw = await this.page.evaluate(listControls, WALK_LIMITS.controls)
      .catch(() => []);
    await this.page.evaluate(badge, this.raw.map(({ n, x, y }) =>
      ({ n, x: Math.max(0, x), y: Math.max(0, y) })));
    const picture = join(this.o.out, `view-${++this.frames}.png`);
    writeFileSync(picture, await this.page.screenshot({ type: "png",
      scale: "css" }));
    await this.page.evaluate(unbadge);
    const controls: WalkControl[] = this.raw.map((c) => ({ n: c.n,
      tag: c.tag, role: c.role, type: c.type, label: c.label, href: c.href,
      inForm: c.inForm, options: c.options,
      refused: pressRefusal(c, this.o.hosts) }));
    return { status, why, picture, url: this.url,
      title: (await this.page.title()).slice(0, 120), controls,
      moves: this.moves, movesLeft: Math.max(0,
        (this.o.moves ?? WALK_LIMITS.moves) - this.moves) };
  }

  private async refuse(move: string, what: string, why: string,
    no: string): Promise<WalkView> {
    const v = await this.look("refused", no);
    await this.note(move, what, why, v);
    return v;
  }

  /** Presses control `n`, or picks `value` in it. */
  async act(n: number, why: string, value?: string): Promise<WalkView> {
    const move = value === undefined ? "press" : "choose";
    const stop = this.over();
    if (stop) return this.refuse(move, String(n), why, stop);
    this.moves += 1;
    const c = this.raw.find((x) => x.n === n);
    if (!c) return this.refuse(move, String(n), why, `no control ${n}`);
    const no = pressRefusal(c, this.o.hosts)
      ?? (value !== undefined && c.tag !== "select"
        ? "only a list is chosen from" : null)
      ?? (c.href ? await robots(c.href, this.o) : null);
    if (no) return this.refuse(move, c.label, why, no);
    const at = `[data-mfw="${n}"]`;
    try {
      await this.gate.wait(new URL(this.url).hostname);
      if (value !== undefined) {
        await this.page.selectOption(at, { label: value },
          { timeout: 5000 });
      } else {
        // a new window loads nothing here: open the link in this one
        await this.page.$eval(at, (e) => e.removeAttribute("target"));
        await this.page.click(at, { timeout: 5000 });
      }
      await this.page.waitForLoadState("load").catch(() => undefined);
    } catch (e) {
      return this.refuse(move, c.label, why, this.sc.net.stop
        ?? `it did not work: ${String((e as Error).message).split("\n")[0]}`);
    }
    return this.after(move, `${c.label || c.tag}${value === undefined
      ? "" : ` = ${value}`}`, why);
  }

  async scroll(to: "down" | "up", why: string): Promise<WalkView> {
    const stop = this.over();
    if (stop) return this.refuse("scroll", to, why, stop);
    this.moves += 1;
    await this.page.evaluate((d) => window.scrollBy(0,
      (d === "down" ? 1 : -1) * innerHeight * 0.85), to);
    return this.after("scroll", to, why);
  }

  async back(why: string): Promise<WalkView> {
    const stop = this.over();
    if (stop) return this.refuse("back", "", why, stop);
    this.moves += 1;
    await this.page.goBack({ waitUntil: "load",
      timeout: WALK_LIMITS.stepMs }).catch(() => undefined);
    return this.after("back", "", why);
  }

  /** A kept picture goes on the trail like any move. */
  async noteKeep(name: string, why: string, picture: string):
    Promise<void> {
    await this.note("keep", name, why, { status: "ok", why: null,
      picture, url: this.url, title: "", controls: [], moves: this.moves,
      movesLeft: 0 });
  }

  async close(): Promise<void> {
    await this.sc.context.close().catch(() => undefined);
    await this.l.close();
  }
}

const walkOpts = (o: WalkOptions) => ({ allowLocal: o.allowLocal === true,
  ...(o.chromium ? { chromium: o.chromium } : {}),
  ...(o.upstream ? { upstream: o.upstream } : {}),
  locale: o.lang === "ar" ? "ar-AE" : "en-GB", scale: 2 });

const blank = (status: WalkView["status"], why: string, url: string):
  WalkView => ({ status, why, picture: null, url, title: "", controls: [],
  moves: 0, movesLeft: 0 });

async function robots(url: string, o: WalkOptions): Promise<string | null> {
  try {
    const r = await robotsCheck(url, { allowLocal: o.allowLocal === true,
      ...(o.upstream ? { upstream: o.upstream } : {}) });
    return r.ok ? null : "the site's robots file asks not to read it";
  } catch (e) {
    return `the robots file could not be read: ${(e as Error).message}`
      .slice(0, 200);
  }
}

/** A GET that does an act is never sent, whoever asks for it. */
async function guardActs(sc: Scene): Promise<void> {
  await sc.context.route("**/*", async (route) => {
    if (actPath(route.request().url())) {
      sc.net.blocked.push("an address that does an act was not sent");
      return route.abort("blockedbyclient");
    }
    return route.fallback();
  });
}
