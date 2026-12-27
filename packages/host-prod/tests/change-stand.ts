// Stand-in maker, judge and flow of the change round: every send counted.
import fs from "node:fs";
import path from "node:path";

export type Stand = ReturnType<typeof stand>;

export function stand() {
  const n = { made: [] as string[], judged: 0 };
  const say = { maker: "ok" as "ok" | "silent" | "throws",
    judge: "pass" as "pass" | "refuse" | "once" | "silent" };
  const maker = async (c: { file: string; differences: string }) => {
    n.made.push(c.differences);
    if (say.maker === "throws") throw new Error("the maker broke");
    if (say.maker === "silent") {
      return { ok: false, code: "not-connected", message: "no answer" };
    }
    const dir = path.join(path.dirname(c.file), "site");
    fs.writeFileSync(path.join(dir, "index.html"),
      `<h1>Demo Bakery ${n.made.length}</h1>`);
    const { loadFixture } = await import(
      "../../contract/tests/marketing-fixture");
    const f = loadFixture("website-build");
    return { records: [{ artifact: "website-build", kind: "make",
      by: "web-developer", buildDir: "site",
      finished: `2026-12-07T1${n.made.length}:00:00Z` }],
    doc: { envelope: { ...f["envelope"] as object, version: 2,
      builtFrom: [{ artifact: "client-brief", version: 1 }] },
    body: f["body"] } };
  };
  const ask = async () => {
    n.judged += 1;
    if (say.judge === "silent") return { text: "" };
    const pass = say.judge === "pass" || (say.judge === "once"
      && n.judged > 1);
    return { text: JSON.stringify({ pass,
      words: pass ? "The change is on the page."
        : "The headline is still small." }) };
  };
  const flow = { main: async (a: string[]) => {
    const [, file, rec] = a as [string, string, string];
    const o = JSON.parse(fs.readFileSync(file, "utf8"));
    o.records.push(JSON.parse(fs.readFileSync(rec, "utf8")));
    fs.writeFileSync(file, JSON.stringify(o));
  } };
  const makers = { "website-build": maker,
    "change-round": { ask, walk: async () => [] } };
  return { n, say, makers, flow };
}
