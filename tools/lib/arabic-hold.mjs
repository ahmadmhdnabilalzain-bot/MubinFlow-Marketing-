// Holds in English every line of a client group that its gate records
// did not judge as it reads now (4wa, 4me): the English goes to
// held.json and the pinned list, and the line leaves the store. The
// records are read, never written.
import fs from "node:fs";
import path from "node:path";

const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
/** Writes JSON with the indent the file already has. */
const write = (f, v) => {
  const indent = /\n( +)/.exec(fs.readFileSync(f, "utf8"))?.[1] ?? "  ";
  fs.writeFileSync(f, `${JSON.stringify(v, null, indent)}\n`);
};
const join = (v) => [v].flat().join("");
const key = (id, ar, en) => JSON.stringify([id, ar, en]);

/** The lines judged by both tiers: seat and tools. */
function judged(dir, g) {
  return ["", ".tools"].map((tier) => {
    const f = path.join(dir, "records", `client_${g}${tier}.json`);
    if (!fs.existsSync(f)) {
      throw new Error(`no record ${path.basename(f)}: nothing held`);
    }
    const r = read(f);
    return new Set((r.body ?? r).lines.map((l) =>
      key(join(l.id), join(l.ar), join(l.en))));
  });
}

/** The file of a group's lines and its two halves in it. */
function halves(dir, g) {
  const own = path.join(dir, "groups", `${g}.json`);
  if (fs.existsSync(own)) {
    const j = read(own);
    return { en: j.en, ar: j.ar, save: () => write(own, j) };
  }
  const [en, ar] = ["en", "ar"].map((l) => path.join(dir, `${l}.json`));
  const [e, a] = [read(en), read(ar)];
  return { en: e[g] ?? {}, ar: a[g] ?? {},
    save: () => { write(en, e); write(ar, a); } };
}

/** Holds the unjudged lines of group `g`; returns their names. */
export function holdUnjudged(g, dir) {
  const sets = judged(dir, g);
  const store = halves(dir, g);
  const out = Object.keys(store.ar).filter((k) => !sets.every((s) =>
    s.has(key(`client.${g}.${k}`, join(store.ar[k]), join(store.en[k])))));
  if (out.length === 0) return out;
  const [heldFile, listFile] = ["held.json", "held-list.json"]
    .map((f) => path.join(dir, f));
  const held = read(heldFile);
  const list = read(listFile);
  held.lines[g] ??= {};
  for (const k of out) {
    held.lines[g][k] = [store.en[k]].flat();
    delete store.en[k];
    delete store.ar[k];
  }
  list.keys = [...new Set([...list.keys, ...out.map((k) => `${g}.${k}`)])]
    .sort();
  store.save();
  write(heldFile, held);
  write(listFile, list);
  return out;
}
