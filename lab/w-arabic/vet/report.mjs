// node lab/w-arabic/vet/report.mjs > lab/w-arabic/vet/tables.md
import fs from "node:fs";
const rd = (n) => JSON.parse(fs.readFileSync(new URL(`scores-${n}.json`,
  import.meta.url), "utf8"));
const NAMES = { rules: "house rules", hunspell: "Hunspell (hunspell-ar)",
  languagetool: "LanguageTool (ar)", camel: "CAMeL Tools (spelling, "
  + "agreement)", "camel+dialect-model": "CAMeL dialect model",
"all together": "all of the above" };
const CLASSES = ["hamza", "ta-marbuta", "agreement", "dialect", "punct"];
for (const [n, title] of [["set", "Set 1 (used to tune)"],
  ["set-heldout", "Set 2 (held out: written after the tools were tuned)"]]) {
  const s = rd(n);
  console.log(`\n### ${title}\n`);
  console.log(`| Tool | Caught | ${CLASSES.join(" | ")} | False alarms |`);
  console.log(`| --- | --- | ${CLASSES.map(() => "---").join(" | ")} | --- |`);
  for (const t of s) {
    console.log(`| ${NAMES[t.tool] ?? t.tool} | ${t.caughtAll.join("/")} | `
      + `${CLASSES.map((c) => (t.caught[c] ?? [0, 0]).join("/")).join(" | ")}`
      + ` | ${t.falseAlarms}/${t.goodLines} |`);
  }
  const T = ["rules", "hunspell", "languagetool", "camel"]
    .map((x) => s.find((y) => y.tool === x));
  const all = new Set(T.flatMap((t) => t.missed));
  console.log("\nCaught by one tool only:\n");
  for (const t of T) {
    const others = T.filter((o) => o !== t);
    const u = [...all].filter((m) => !t.missed.includes(m)
      && others.every((o) => o.missed.includes(m)));
    console.log(`- ${NAMES[t.tool]}: ${u.length}`
      + (u.length ? ` (${u.join("; ")})` : ""));
  }
}
