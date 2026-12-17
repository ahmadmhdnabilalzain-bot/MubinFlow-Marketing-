// Tests for the sound library: loudness, clipping, length, catalogue.
// One real build (real ffmpeg) is shared by every test.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { before, test } from "node:test";
import { inflateSync } from "node:zlib";
import { buildPacks, catalogueJson, shaList } from
  "./lib/sound/pack.mjs";
import { judgeRow, seamJump } from "./lib/sound/checks.mjs";
import { RECIPES } from "./lib/sound/recipes.mjs";
import { KINDS, TARGETS } from "./lib/sound/targets.mjs";
import { decodeWav } from "./lib/sound/wav.mjs";
import { PALETTE } from "./lib/sound/waveform.mjs";
import { measure } from "./lib/sound/loudness.mjs";
import { sha256, synth } from "./lib/sound/build.mjs";

let out, rows;
before(async () => {
  out = fs.mkdtempSync(path.join(os.tmpdir(), "sound-lib-"));
  rows = await buildPacks(out);
}, { timeout: 180000 });

const wavOf = (r) => path.join(out, r.kind, `${r.slug}.wav`);

test("at least 150 original sounds, every kind, unique names", () => {
  assert.ok(RECIPES.length >= 150, `only ${RECIPES.length}`);
  assert.equal(new Set(RECIPES.map((r) => r.slug)).size, RECIPES.length);
  for (const k of KINDS) {
    assert.ok(RECIPES.some((r) => r.kind === k), `no ${k}`);
  }
  assert.equal(rows.length, RECIPES.length);
});

test("every row passes the rules (loudness, peak, length)", () => {
  for (const r of rows) assert.deepEqual(judgeRow(r), [], r.slug);
});

test("loudness: files re-measured sit on their kind's target", async () => {
  for (const r of rows.filter((_, i) => i % 5 === 0)) {
    const m = await measure(wavOf(r)), t = TARGETS[r.kind];
    assert.equal(Math.round(m.lufs * 10) / 10, r.lufs, r.slug);
    assert.ok(m.truePeakDb <= t.tp + 0.05, `${r.slug} peak`);
    assert.ok(r.limited ? m.lufs <= t.lufs + 0.1
      : Math.abs(m.lufs - t.lufs) <= t.tol, `${r.slug} ${m.lufs}`);
  }
});

test("loudness is normalised: the spread inside a kind is small", () => {
  for (const k of KINDS) {
    const free = rows.filter((r) => r.kind === k && !r.limited);
    const l = free.map((r) => r.lufs);
    assert.ok(Math.max(...l) - Math.min(...l) <= 1.5, k);
  }
});

test("no clipping: no sample at full scale in any file", () => {
  for (const r of rows) {
    const { samples } = decodeWav(fs.readFileSync(wavOf(r)));
    let m = 0;
    for (const v of samples) m = Math.max(m, Math.abs(v));
    assert.ok(m < 0.999, `${r.slug} reaches ${m}`);
    assert.ok(m > 0.01, `${r.slug} is nearly silent`);
  }
});

test("length: every sound is inside its kind's range", () => {
  for (const r of rows) {
    const { samples, rate } = decodeWav(fs.readFileSync(wavOf(r)));
    const s = samples.length / rate, t = TARGETS[r.kind];
    assert.ok(s >= t.min && s <= t.max, `${r.slug} ${s}`);
    assert.ok(Math.abs(s - r.seconds) < 0.002, `${r.slug} row`);
  }
});

test("ambience beds are 12 s and loop with no jump at the seam", () => {
  const beds = rows.filter((r) => r.kind === "ambience");
  assert.equal(beds.length, 10);
  for (const r of beds) {
    const { samples } = decodeWav(fs.readFileSync(wavOf(r)));
    assert.equal(samples.length, 12 * 44100, r.slug);
    assert.ok(seamJump(samples) < 0.05, `${r.slug} seam`);
  }
});

test("catalogue: kind, length, LUFS, peak, tags; matches the files", () => {
  const c = JSON.parse(catalogueJson(rows));
  assert.equal(c.count, rows.length);
  for (const r of c.rows) {
    for (const f of ["kind", "seconds", "lufs", "truePeakDb", "tags"]) {
      assert.ok(r[f] !== undefined && r[f] !== null, `${r.slug} ${f}`);
    }
    assert.ok(Number.isFinite(r.lufs) && r.tags.length > 0);
    assert.equal(r.sha256.wav, sha256(fs.readFileSync(wavOf(r))));
    assert.equal(r.origin, "synthesis");
  }
});

test("sha256 list names every WAV and MP3 once, under audio/", () => {
  const lines = shaList(rows).trim().split("\n");
  assert.equal(lines.length, rows.length * 2);
  assert.ok(lines.every((l) =>
    /^[0-9a-f]{64} {2}audio\/\S+\.(wav|mp3)$/.test(l)));
  for (const l of lines) {
    const [h, f] = l.split("  ");
    const file = path.join(out, f.replace(/^audio\//, ""));
    assert.equal(h, sha256(fs.readFileSync(file)), f);
  }
});

test("packs: licence, README, page, and a PNG cover per sound", () => {
  for (const k of KINDS) {
    const d = path.join(out, k);
    assert.match(fs.readFileSync(path.join(d, "LICENSE.txt"), "utf8"),
      /CC0 1\.0/);
    assert.match(fs.readFileSync(path.join(d, "README.md"), "utf8"),
      /LUFS/);
    assert.match(fs.readFileSync(path.join(d, "index.html"), "utf8"),
      /<audio/);
  }
  for (const r of rows) {
    const png = fs.readFileSync(path.join(out, r.kind,
      `${r.slug}.png`));
    assert.equal(png.subarray(1, 4).toString(), "PNG");
    assert.ok(png.length < 6000, `${r.slug} cover is ${png.length}`);
    for (const e of ["mp3", "wav"]) {
      assert.ok(fs.statSync(wavOf(r).replace(/wav$/, e)).size > 0);
    }
  }
});

test("MP3 is a real MP3 of the same length", () => {
  const r = rows[0];
  const mp3 = wavOf(r).replace(/wav$/, "mp3");
  const secs = execFileSync("ffprobe", ["-v", "error", "-show_entries",
    "format=duration", "-of", "csv=p=0", mp3]).toString();
  assert.ok(Math.abs(Number(secs) - r.seconds) < 0.1);
});

test("cover colours come only from the MubinFlow palette", () => {
  const ok = new Set(Object.values(PALETTE).map((c) => c.join(",")));
  assert.equal(ok.size, 5);
  for (const r of rows.filter((_, i) => i % 7 === 0)) {
    const png = fs.readFileSync(path.join(out, r.kind,
      `${r.slug}.png`));
    const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
    const raw = inflateSync(png.subarray(41, png.length - 12));
    assert.equal(raw.length, (w * 3 + 1) * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * (w * 3 + 1) + 1 + x * 3;
      const c = `${raw[o]},${raw[o + 1]},${raw[o + 2]}`;
      assert.ok(ok.has(c), `${r.slug} has colour ${c}`);
    }
  }
});

test("synthesis is deterministic: same seed, same bytes", () => {
  for (const r of RECIPES.filter((_, i) => i % 30 === 0)) {
    assert.equal(sha256(Buffer.from(synth(r).buffer)),
      sha256(Buffer.from(synth(r).buffer)), r.slug);
  }
});

test("the rules catch planted faults", () => {
  const good = rows.find((r) => r.kind === "notification");
  assert.deepEqual(judgeRow(good), []);
  const bad = (patch) => judgeRow({ ...good, ...patch });
  assert.ok(bad({ lufs: good.lufs + 6 }).length, "too loud");
  assert.ok(bad({ lufs: good.lufs - 6 }).length, "too quiet");
  assert.ok(bad({ truePeakDb: 0.5 }).length, "peak over ceiling");
  assert.ok(bad({ samplePeak: 1 }).length, "clipping");
  assert.ok(bad({ seconds: 30 }).length, "too long");
  assert.ok(bad({ seconds: 0.001 }).length, "too short");
  assert.ok(bad({ tags: [] }).length, "no tags");
  assert.ok(bad({ lufs: NaN }).length, "silence");
  assert.ok(seamJump(new Float32Array([0.5, 0, -0.5])) > 0.05);
});
