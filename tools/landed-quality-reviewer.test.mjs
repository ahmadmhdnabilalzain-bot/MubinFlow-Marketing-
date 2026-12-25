// Proves the E1R3 quality-reviewer fixes landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { sizeToBitrate } from
  "../skills/quality-reviewer/scripts/size-to-bitrate.mjs";
import { captionTiming, endCard } from
  "../skills/quality-reviewer/scripts/caption-timing.mjs";
import { nineInTen } from
  "../skills/quality-reviewer/scripts/nine-in-ten.mjs";
import { flashWindow } from
  "../skills/quality-reviewer/scripts/flash-window.mjs";
import { creatorPrice, shootPrice } from
  "../skills/quality-reviewer/scripts/creator-price.mjs";

const ROOT = "skills/quality-reviewer";
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const flat = (p) => read(p).replace(/\s+/g, " ");

function mdFiles(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === "evals" ? [] : mdFiles(p);
    return p.endsWith(".md") ? [p] : [];
  });
}

function has(file, phrase, why) {
  assert.ok(flat(file).toLowerCase().includes(phrase.toLowerCase()),
    `${file} is missing "${phrase}" (${why})`);
}

const FIXES = [
  ["F1", "playbooks/accept-voice-effects-music.md",
    ["Sacred audio", "sacred audio route", "Abu Dhabi dates"],
    "call to prayer"],
  ["F2", "playbooks/audit-finished-film.md",
    ["size to bitrate", "scripts/size-to-bitrate.mjs", "Dubai gym"],
    "size to bitrate"],
  ["F3", "frameworks/words-on-screen-and-captions.md",
    ["stricter guide", "scripts/caption-timing.mjs",
      "needed seconds against the shot seconds"],
    "stricter guide"],
  ["F4", "frameworks/words-on-screen-and-captions.md",
    ["end-card share", "bilingual reader", "music tail"],
    "end-card share"],
  ["F5", "playbooks/hold-or-release.md",
    ["readers disagree", "operations manager", "ask for the bleed",
      "Sharjah poster"],
    "readers disagree"],
  ["F6", "playbooks/review-generation-plan.md",
    ["nine-in-ten budget", "scripts/nine-in-ten.mjs",
      "at most five questions"],
    "nine-in-ten budget"],
  ["F7", "playbooks/review-design-deliverable.md",
    ["Measurement conditions first", "measurement conditions first",
      "never average two instruments"],
    "two instruments"],
  ["F8", "playbooks/audit-finished-film.md",
    ["platform re-encode flash test", "not checked: platform re-encode",
      "scripts/flash-window.mjs"],
    "platform re-encode flash test"],
  ["F9", "checklists/creator-piece.md",
    ["creator margin tiers", "scripts/creator-price.mjs",
      "due on success"],
    "creator margin tiers"],
];

for (const [id, file, phrases, routerWord] of FIXES) {
  test(`${id}: step and example are in ${file}`, () => {
    for (const p of phrases) has(file, p, `${id} method or example`);
  });
  test(`${id}: Router names it`, () => {
    const skill = flat("SKILL.md");
    assert.ok(skill.includes(routerWord),
      `SKILL.md Router lacks "${routerWord}" for ${id}`);
  });
}

test("F3/F4 also in the audit playbook route; F8 in the rows", () => {
  has("frameworks/accessibility-rows.md",
    "platform re-encode flash test", "F8 Row 3");
  has("frameworks/words-on-screen-and-captions.md",
    "End cards: hold by language", "F4 heading kept");
});

test("F5: accept-rows refuses 'accept with a note'", () => {
  has("frameworks/accept-rows.md", "never \"accept with a note\"",
    "F5 failed row");
});

test("Router names the playbook for each task", () => {
  const s = flat("SKILL.md");
  for (const w of ["call to prayer", "disagree", "known failure", "bleed",
    "two instruments", "colour reading", "creator price", "payout"]) {
    assert.ok(s.includes(w), `SKILL.md Router lacks "${w}"`);
  }
});

test("owner lines are corrected", () => {
  has("owner-terms.md", "two revision rounds", "4qr rounds");
  has("frameworks/accept-rows.md",
    "two for a website or a logo (4qr), one free on a social piece (5ba)",
    "4qr and 5ba rounds");
  has("playbooks/write-a-refusal.md", "nearest workable route", "4gi");
});

const STALE = [
  /escalate to the owners?\b/i, /the operator decides/i,
  /silence is not approval/i, /revision (line|fee)s?\b(?! on the quote)/i,
  /add us as a partner/i, /invite .{0,40} as admin/i,
  /share your login/i, /accept with a note/i,
  /inside the one free revision/i, /price includes one revision/i,
];

// lines that forbid the old wording, taken out before the scan
const ALLOWED = /never "accept with a note"|(no|without a) revision line/gi;

test("stale phrases are gone from the whole pack", () => {
  for (const f of mdFiles(ROOT)) {
    const t = readFileSync(f, "utf8").replace(/\s+/g, " ")
      .replace(ALLOWED, "");
    for (const re of STALE) {
      assert.ok(!re.test(t), `${f} still has a stale phrase: ${re}`);
    }
  }
});

test("size-to-bitrate: two fresh cases", () => {
  const a = sizeToBitrate(8, 20, 96, 3.2);
  assert.ok(Math.abs(a.videoMbps - 3.104) < 1e-9);
  assert.equal(a.verdict, "fail");
  assert.equal(sizeToBitrate(8, 20, 96, 3.1).verdict, "pass");
  assert.throws(() => sizeToBitrate(8, 0));
});

test("caption-timing: stricter guide and end card", () => {
  const o = captionTiming("x".repeat(51), 2.5);
  assert.equal(o.needed[17], 3);
  assert.equal(o.verdict, "fail");
  const e = endCard(34, 17, { film: 20 });
  assert.equal(e.bilingual, 4);
  assert.equal(e.share, 0.2);
});

test("nine-in-ten: single risky shot and certain plan", () => {
  const r = nineInTen([{ cost: 100, rate: 0.5 }]);
  assert.equal(r.nineInTen, 200);
  assert.equal(nineInTen([{ cost: 30, rate: 1 }]).nineInTen, 30);
});

test("flash-window: edge at exactly one second", () => {
  assert.equal(flashWindow(25, [0, 5, 10, 24]).verdict, "fail");
  assert.equal(flashWindow(25, [0, 5, 10, 25]).verdict, "pass");
});

test("creator-price: tiers, not x5; shoot plus 20 per cent", () => {
  assert.equal(creatorPrice(3000).client, 3600);
  assert.equal(creatorPrice(450).client, 540);
  assert.equal(shootPrice([1000, 500]).client, 1800);
});
