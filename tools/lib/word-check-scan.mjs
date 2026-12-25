// Which code files hold a word pattern beside a fault (LEDGER 5br): the
// scan behind tools/meaning-check.test.mjs. A file it finds that is not
// in tools/fixtures/word-checks.json has not been classed.
import fs from "node:fs";
import path from "node:path";

const SKIP_DIR = /node_modules|dist|tests|\.next/;
const SKIP = /test|testkit|standin|cases|word-check-scan|\.d\./;
const WORDS = new RegExp("(\\/|new RegExp\\(|rx\\(\\[)[^\\n]{0,200}"
  + "(\\\\\\\\?b|\\()[^\\n]{0,60}[A-Za-z]{3,}[^\\n|]{0,30}\\|"
  + "[^\\n|]{0,30}[A-Za-z]{3,}\\|");
const FAULT = /fault|problem|refus|throw/i;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIR.test(e.name)) walk(p, out);
    } else if (/\.(mjs|ts)$/.test(e.name) && !SKIP.test(e.name)) out.push(p);
  }
  return out;
}

export function wordCheckFiles(root) {
  const pk = path.join(root, "packages");
  const dirs = [path.join(root, "tools", "lib"), ...(fs.existsSync(pk)
    ? fs.readdirSync(pk).map((p) => path.join(pk, p, "src"))
    : [])].filter((d) => fs.existsSync(d));
  return dirs.flatMap((d) => walk(d)).filter((f) => {
    const t = fs.readFileSync(f, "utf8");
    return WORDS.test(t) && FAULT.test(t);
  }).map((f) => path.relative(root, f)).sort();
}
