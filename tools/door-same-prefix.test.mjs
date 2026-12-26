// The maker, the reviewer, the judge and the chat seat of one piece
// carry the same service pool prefix (LEDGER 4vc), and the stable part
// of the door has nothing of the role, the task or the day in it
// (4ut). Each test fails on the break it names.
import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { LIVE_FILE, liveFaults } from "./lib/pool-page.mjs";
import { REPO } from "./lib/knowledge-pool.mjs";
import { assemble, recordOf } from "./lib/model-door.mjs";
import { SERVICES } from "./lib/knowledge-pool.mjs";
import { prefixHash } from "./lib/cache-check-live.mjs";
import { CACHE_BOUNDARY, firstDifference, systemWith, volatileIn }
  from "./lib/prompt-cache.mjs";

const sha = (t) => crypto.createHash("sha256").update(t).digest("hex")
  .slice(0, 16);
// maker, reviewer, judge, chat: the four call paths of a piece
const SEATS = { website: "web-developer", "logo-and-identity":
  "logo-designer", "social-content": "social-media-manager",
"seo-geo": "seo-specialist", "social-campaigns": "ppc-specialist",
"pictures-and-video": "film-producer" };
const PATHS = (s) => ({ maker: SEATS[s], reviewer: "quality-reviewer",
  judge: "creative-director", chat: "account-manager" });
const doors = new Map();
const door = (role, service, query) => {
  const key = `${role}|${service}|${query ?? ""}`;
  if (!doors.has(key)) doors.set(key, assemble(role, undefined,
    { service, query, stepKind: "make" }));
  return doors.get(key);
};
const line = (k, model = "claude-sonnet-5-5") => ({ ...recordOf(k),
  model });

test("4vc: maker, reviewer, judge and chat carry one prefix a service",
  () => {
    for (const s of SERVICES) {
      const made = door(PATHS(s).maker, s);
      for (const [name, role] of Object.entries(PATHS(s))) {
        const k = door(role, s);
        assert.equal(firstDifference(made.prefix, k.prefix), -1,
          `${s}: the ${name} (${role}) carries another prefix`);
        assert.equal(sha(k.prefix), sha(made.prefix));
        assert.equal(prefixHash(line(k)), prefixHash(line(made)),
          `${s}: the ${name}'s usage line has another prefix hash`);
      }
    }
  });

test("4vc: planted: a seat of another service has another hash", () => {
  const a = door("quality-reviewer", "website");
  const b = door("quality-reviewer", "seo-geo");
  assert.notEqual(sha(a.prefix), sha(b.prefix));
  assert.notEqual(prefixHash(line(a)), prefixHash(line(b)));
});

test("4vc: planted: a usage line with no pool record has no hash", () => {
  const k = door("quality-reviewer", "website");
  assert.equal(prefixHash({ ...line(k), pool: undefined }), null);
});

test("4ut: the task and the role come after the cache boundary", () => {
  for (const s of SERVICES) {
    const k = door(PATHS(s).maker, s, "a plan for the opening week");
    const plain = door(PATHS(s).maker, s);
    assert.equal(firstDifference(k.prefix, plain.prefix), -1,
      `${s}: the task changed the stable part`);
    const sys = systemWith(k, "You are the maker of this piece.");
    const at = sys.indexOf(CACHE_BOUNDARY);
    assert.equal(sys.slice(0, at).trimEnd(), k.prefix.trimEnd());
    assert.ok(sys.indexOf("You are the maker") > at);
    assert.ok(sys.indexOf(k.tail) > at);
    assert.deepEqual(volatileIn(k.prefix), []);
  }
});

test("4ut: planted: a clock or the role in the stable part is found",
  () => {
    const k = door("account-manager", "website");
    assert.deepEqual(volatileIn(`${k.prefix}\n2026-12-21T10:00:00`),
      ["the prefix carries a clock time"]);
    assert.notEqual(firstDifference(k.prefix, `You are the judge.\n${k
      .prefix}`), -1);
  });

test("4ut: the live record: every call path warm at 90 per cent or more",
  () => {
    const live = JSON.parse(fs.readFileSync(path.join(REPO, LIVE_FILE),
      "utf8"));
    assert.deepEqual(liveFaults(live), []);
  });

test("4ut: planted: a warm call under 90 per cent, or a path unmeasured",
  () => {
    const m = (read) => ({ tokensIn: 100, cacheRead: read });
    const all = { maker: m(95), reviewer: m(95), judge: m(95),
      chat: m(95) };
    assert.deepEqual(liveFaults({ services: { website: all } }), []);
    assert.deepEqual(liveFaults({ services: { website: { ...all,
      judge: m(89) } } }), ["website judge: a warm call read 89.0 per "
      + "cent from the cache"]);
    const low = { service: "website", path: "judge", ...m(84) };
    assert.deepEqual(liveFaults({ services: { website: all },
      below: [{ ...low, why: "a long piece" }] }), []);
    assert.deepEqual(liveFaults({ services: { website: all },
      below: [low] }), ["below website judge: no cause is given"]);
    const { chat, ...three } = all;
    assert.deepEqual(liveFaults({ services: { website: three } }),
      ["no live measurement of the chat path"]);
  });
