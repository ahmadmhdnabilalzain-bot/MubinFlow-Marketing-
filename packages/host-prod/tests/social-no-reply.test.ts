// SOC-22 (LEDGER 4uo): the content service never replies to comments
// or messages; replies belong to the ads service. These checks fail if
// a reply step or a reply door is ever added to the content order:
// the door list of the ports it is given, the calls it makes while a
// whole order runs, and the words of its own sources.
import { made } from "./social-made";
import { pgRecords } from "../src/kv";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  JOBS, recordSocialAct, socialOrderJobs, type SocialPiece,
  type SocialSeams,
} from "@payroll/marketing-worker-service";
import { jobsEnv } from "../src/runner-steps";
import { socialBookPorts } from "../src/social-ports";
import { CLIENT } from "./kit";
import { world } from "./social-world";

const FOLDER = fs.mkdtempSync(path.join(os.tmpdir(), "snr-"));
process.env["MARKETING_SERVICE_FOLDER"] = FOLDER;
const T0 = Date.parse("2026-12-21T08:00:00Z");
const iso = (h: number) => new Date(T0 + h * 3_600_000).toISOString();
const PLANT = process.env["SOC_GUARD_PLANT"] === "1";

/** Every door the content order may have: the order book, its own
 * facts, the maker and its seats, the client's own acts on a piece
 * (approve or comment on a piece, never a platform comment) and the
 * delivery of the package, and the account's own best hours from its
 * results (4wm; it reads no public text), and the brief its captions are
 * checked against. Nothing else. */
const ALLOWED_DOORS = ["acts", "bestHours", "captionRules", "deliver",
  "facts", "makeSet",
  "orders", "parts", "remake", "repair", "revise", "senior", "settle"];
/** A door name that reads or answers what the public wrote. */
const REPLY_DOOR = new RegExp("reply|replies|respond|moderat|inbox|"
  + "conversation|directmessage|mention|comment", "i");

/** Throws when a door list holds anything outside the allowed doors. */
function guardDoors(names: string[]): void {
  const extra = names.filter((n) => !ALLOWED_DOORS.includes(n));
  const reply = names.filter((n) => REPLY_DOOR.test(n));
  if (extra.length > 0 || reply.length > 0) {
    throw new Error(`the content order has doors it must not: ${
      [...new Set([...extra, ...reply])].join(", ")}`);
  }
}

const piece = (id: string): SocialPiece => ({ id, kind: "post",
  platform: "instagram", day: "2026-12-28", files: [`${id}.png`],
  standIn: false, caption: { en: `Bread ${id}` } });

const seams = (): SocialSeams => ({
  makeSet: async (_c, _o, n, _at, _day, mix) => ({ ok: true,
    pieces: made(n, mix, piece) }),
  senior: async () => ({ ok: true }),
  repair: async (_c, _o, p) => p, revise: async (_c, _o, p) => p,
  remake: async (_c, _o, p) => p, parts: async () => false,
  deliver: async () => ({ ok: true, ref: "zips/x.zip",
    sha256: "a".repeat(64) }) });

/** Records every property read of an object, and every call. */
function spy<T extends object>(target: T, log: string[], tag: string): T {
  return new Proxy(target, { get(t, k, r) {
    const v = Reflect.get(t, k, r);
    if (typeof k !== "string") return v;
    log.push(`${tag}.${k}`);
    return typeof v === "function" ? (...a: unknown[]) => {
      log.push(`${tag}.${k}()`);
      return (v as (...x: unknown[]) => unknown).apply(t, a);
    } : v;
  } });
}

describe("SOC-22: no reply door on the content order", () => {
  it("the ports the order is given hold the allowed doors only",
    async () => {
      const w = await world();
      const doors = Object.keys(socialBookPorts(w.h, seams()));
      if (PLANT) doors.push("replyToComment");
      expect([...doors].sort()).toEqual(ALLOWED_DOORS);
      expect(() => guardDoors(doors)).not.toThrow();
      await w.h.close();
    }, 60_000);

  it("planted: a reply, moderate or inbox door is caught", () => {
    for (const bad of ["reply", "replyToComment", "moderate", "inbox",
      "listConversations", "readComments", "answerDm", "respond"]) {
      expect(() => guardDoors([...ALLOWED_DOORS, bad]))
        .toThrow(/doors it must not/);
    }
    expect(() => guardDoors(ALLOWED_DOORS)).not.toThrow();
  });

  it("the job ports of the content order hold no platform connector",
    async () => {
      const w = await world();
      const env = jobsEnv(w.h, { env: {}, social: seams() as never }, "w");
      const names = Object.keys(env.ports);
      expect(names).not.toContain("connector");
      expect(names.filter((n) => REPLY_DOOR.test(n))).toEqual([]);
      await w.h.close();
    }, 60_000);
});

describe("SOC-22: a whole order never reads or answers the public",
  () => {
    it("from the first set to delivery, no connector call is made and "
      + "only the allowed doors are used", async () => {
      const w = await world({ pay: true });
      const log: string[] = [];
      const real = w.h.ports.connector;
      (w.h.ports as { connector: typeof real }).connector =
        spy(real, log, "connector");
      const env = jobsEnv(w.h, { env: {}, social: seams() as never }, "w");
      const social = spy(env.ports.socialOrders!, log, "social");
      const ports = new Proxy(env.ports, { get(t, k, r) {
        if (typeof k === "string") log.push(`ports.${k}`);
        return k === "socialOrders" ? social : Reflect.get(t, k, r);
      } });
      const job = JOBS.find((j) => j.id === "social-order")!;
      const tick = (at: string) => socialOrderJobs(
        { ...env, ports } as never, job, CLIENT, at, "Asia/Dubai");
      await tick(iso(0));
      const recs = pgRecords(w.h.db, w.h.time.iso);
      for (let i = 1; i <= 12; i++) {
        await recordSocialAct(recs, CLIENT, w.order,
          { piece: `p${i}`, kind: "approve" }, iso(1));
      }
      await tick(iso(2)); await tick(iso(3));
      const calls = log.filter((x) => x.endsWith("()"));
      expect(calls.filter((x) => x.startsWith("connector."))).toEqual([]);
      const used = [...new Set(calls.filter((x) => x.startsWith("social."))
        .map((x) => x.slice(7, -2)))];
      expect(used).toContain("makeSet");
      expect(used).toContain("deliver");
      expect(() => guardDoors(PLANT ? [...used, "reply"] : used))
        .not.toThrow();
      const touched = [...new Set(log.filter((x) =>
        x.startsWith("ports.")).map((x) => x.slice(6)))];
      expect(touched).toEqual(["socialOrders"]);
      await w.h.close();
    }, 90_000);

    it("planted: a connector call made during an order is seen",
      async () => {
        const w = await world({ pay: true });
        const log: string[] = [];
        const bad = spy({ reply: async () => 1 }, log, "connector");
        await bad.reply();
        expect(log.filter((x) => x.startsWith("connector.")
          && x.endsWith("()"))).toEqual(["connector.reply()"]);
        await w.h.close();
      }, 60_000);
  });

describe("SOC-22: the order's own sources have no reply step", () => {
  const ROOT = path.resolve(__dirname, "../..");
  const WS = path.join(ROOT, "worker-service/src");
  const files = [
    ...fs.readdirSync(WS).filter((f) => f.startsWith("social-order"))
      .map((f) => path.join(WS, f)),
    ...["social-ports.ts", "social-form.ts"]
      .map((f) => path.join(ROOT, "host-prod/src", f)),
  ];
  /** The code of a file, its comment lines taken out. */
  const code = (f: string) => fs.readFileSync(f, "utf8").split("\n")
    .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
  const BANNED = new RegExp("\\b(reply|replies|replyTo|moderate|"
    + "moderation|listConversations|readComments|listComments|"
    + "getComments|inbox|directMessage)\\b|\\.connector\\b|"
    + "MarketingConnector", "i");

  it("finds the sources it scans", () => {
    expect(files.length).toBeGreaterThanOrEqual(6);
    for (const f of files) expect(fs.existsSync(f)).toBe(true);
  });
  it("none reads comments or messages, replies, or reaches a "
    + "platform connector", () => {
    const bad = files.filter((f) => BANNED.test(code(f)));
    expect(bad.map((f) => path.basename(f))).toEqual([]);
  });
  it("planted: a source with a reply step is caught", () => {
    expect(BANNED.test("await c.connector.reply(client, id, text)"))
      .toBe(true);
    expect(BANNED.test("const m = await listConversations(c)")).toBe(true);
    expect(BANNED.test("kind: \"comment\"; text: string")).toBe(false);
  });
});
