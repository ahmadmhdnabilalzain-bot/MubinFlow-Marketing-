// The tools tier of the Arabic gate (LEDGER 4vq): the open-source
// checkers alone, no judged seat. hunspell with our rules, LanguageTool
// (Arabic) and CAMeL Tools (morphology and the dialect of each line)
// all run on this machine; a text passes when each has run and every
// finding is either gone (the text was fixed at its source) or cleared
// by a named reason in tools/arabic-tools-cleared.json (correct Arabic
// that a tool's dictionary lacks, or a rule that misfires).
import { LT_PORT } from './languagetool-server.mjs';
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkLines, DICT_PATH } from "../arabic-check.mjs";
import { gatedFetch } from "./usage.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "../..");
const SRC = (p) => pathToFileURL(path.join(ROOT, p)).href;
export const CLEARED_FILE = path.join(ROOT, "tools",
  "arabic-tools-cleared.json");

const sha = (f) => createHash("sha256").update(fs.readFileSync(f))
  .digest("hex").slice(0, 12);
const oneLine = (s) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, 280);

/** The version of each tool, as this machine runs it. */
export async function toolVersions() {
  const py = process.env.ARABIC_TOOLS_PYTHON ?? "python3";
  const cam = spawnSync(py, ["-c", "import camel_tools as c;"
    + "print(c.__version__)"], { encoding: "utf8" });
  const data = (() => {
    try {
      const v = JSON.parse(fs.readFileSync(path.join(
        process.env.CAMELTOOLS_DATA ?? "", "versions.json"), "utf8"));
      return Object.entries(v).map(([k, x]) => `${k} ${x}`).join(", ");
    } catch { return "data unknown"; }
  })();
  const hs = spawnSync("hunspell", ["--version"], { encoding: "utf8" });
  const res = await gatedFetch(`http://127.0.0.1:${LT_PORT}/v2/check`, { method:
    "POST", headers: { "content-type": "application/x-www-form-urlencoded"
    }, body: new URLSearchParams({ language: "ar", text: "ا" }) })
    .then((r) => r.json()).catch(() => ({}));
  return {
    hunspell: `${/Hunspell [\d.]+/.exec(hs.stdout)?.[0] ?? "unknown"}, `
      + `ar_AE dictionary ${sha(`${DICT_PATH}.dic`)}`,
    languagetool: `LanguageTool ${res.software?.version ?? "unknown"}`,
    camel: `camel-tools ${cam.stdout.trim() || "unknown"}; ${data}`,
  };
}

/** The cleared findings: { tool, excerpt?, startsWith?, because }. */
export const loadCleared = () => JSON.parse(fs.readFileSync(
  CLEARED_FILE, "utf8")).cleared;

const clearOf = (cleared, f) => cleared.find((c) => c.tool === f.tool
  && (c.excerpt === undefined || c.excerpt === f.excerpt)
  && (c.startsWith === undefined || f.message.startsWith(c.startsWith)))
  ?.because;

/** Runs the three tools on the lines; returns the record's parts. */
export async function runTools(lines) {
  const gate = await import(SRC("packages/arabic-gate/src/index.ts"));
  const cleared = loadCleared();
  const hs = checkLines(lines.map((l) => ({ id: l.id, ar: l.ar })));
  const lt = await gate.marketingRunLanguageTool(lines);
  const cm = await gate.marketingRunCamel(lines, ["--dialect-uae"]);
  const raw = [
    ...hs.findings.map((f) => ({ tool: "hunspell", line: f.line,
      excerpt: f.excerpt, message: `${f.rule}: ${f.message}`,
      fix: f.fix })),
    ...(lt.ran ? lt.findings : []).map((f) => ({ tool: "languagetool",
      line: f.line, excerpt: f.excerpt, message: oneLine(f.message),
      fix: f.fix })),
    ...(cm.ran ? cm.findings : []).map((f) => ({ tool: "camel",
      line: f.line, excerpt: f.excerpt, message: oneLine(f.message),
      fix: f.fix })),
  ];
  const findings = raw.map((f) => {
    const because = clearOf(cleared, f);
    const fix = f.fix === undefined ? undefined : oneLine(f.fix);
    return { tool: f.tool, line: f.line, excerpt: f.excerpt.slice(0, 300),
      message: f.message, ...(fix ? { fix } : {}),
      ...(because ? { clearedBecause: because } : {}) };
  });
  const v = await toolVersions();
  const ran = { hunspell: hs.spell.ran, languagetool: lt.ran, camel: cm.ran };
  const tools = ["hunspell", "languagetool", "camel"].map((t) => ({
    tool: t, version: v[t], ran: ran[t],
    findings: findings.filter((f) => f.tool === t).length }));
  return { tools, findings, why: { languagetool: lt.why, camel: cm.why } };
}
