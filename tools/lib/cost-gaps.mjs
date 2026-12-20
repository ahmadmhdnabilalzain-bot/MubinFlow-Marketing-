// The paid calls the usage gateway does not see (LEDGER 4ro): a source
// scan. A listed seam that still calls the platform's `fetch` itself is
// a gap, reported with its file and line; a seam that goes through
// `gatedFetch`, `gatedHttp` or `gatedCommand` is metered. Claude calls
// by the command line must pass `gatedCommand` too.
import fs from "node:fs";
import path from "node:path";

const RAW = /(?<![.\w])fetch\(/;
const GATE = /gated(Fetch|Http|Command)\b/;
const UNKNOWN = "price unknown";

/** Seams to a vendor that charges: where the raw call is, and what is
 * charged. Anything not listed is a free or unpaid interface. */
export const PAID_SEAMS = [
  { file: "packages/queue/src/metered-session.ts", vendor: "Anthropic",
    what: "Message Batches API (the batch seam)", price: UNKNOWN },
  { file: "packages/public-provider/src/http.ts",
    vendor: "ScrapeCreators", what: "public-figures data calls",
    price: UNKNOWN },
  { file: "packages/connect-email/src/http.ts", vendor: "Mailgun",
    what: "email sending and domain calls", price: UNKNOWN },
  { file: "packages/connect-whatsapp/src/http.ts", vendor: "WhatsApp",
    what: "business messages (billed per message)", price: UNKNOWN },
  { file: "packages/connect-x/src/http.ts", vendor: "X",
    what: "X API calls (billed per use)", price: UNKNOWN },
  { file: "packages/connect-zernio/src/client.ts", vendor: "Zernio",
    what: "scheduling and publishing API", price: UNKNOWN },
  { file: "packages/pay-stripe/src/index.ts", vendor: "Stripe",
    what: "card fee per payment (a share of the sale)",
    price: UNKNOWN },
  { file: "packages/pay-telr/src/http.ts", vendor: "Telr",
    what: "card fee per payment (a share of the sale)",
    price: UNKNOWN },
  { file: "packages/site-deploy/src/http.ts",
    vendor: "hosting and DNS providers", what: "deploy and DNS calls",
    price: UNKNOWN },
  { file: "packages/host-pg/src/blobs-object.ts",
    vendor: "object storage (S3 compatible)", what: "file storage",
    price: UNKNOWN },
];

const read = (root, f) => {
  const p = path.join(root, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8").split("\n") : null;
};

/** The unmetered raw `fetch(` lines of the listed seams. */
export function seamGaps(root, seams = PAID_SEAMS) {
  return seams.flatMap((s) => {
    const lines = read(root, s.file);
    if (!lines) return [];
    return lines.flatMap((t, i) => RAW.test(t) && !/^\s*\/\//.test(t)
      ? [{ file: s.file, line: i + 1, vendor: s.vendor, what: s.what,
        price: s.price }] : []);
  });
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(mjs|ts)$/.test(e.name) && !/\.test\./.test(e.name)) {
      out.push(p);
    }
  }
  return out;
}

/** Files that start the Claude command line without the gateway. */
export function claudeGaps(root) {
  return ["tools", "packages"].flatMap((d) => walk(path.join(root, d)))
    .flatMap((abs) => {
      const text = fs.readFileSync(abs, "utf8");
      const rel = path.relative(root, abs);
      if (rel.endsWith("claude-spawn.mjs") || GATE.test(text)) return [];
      const at = text.split("\n").findIndex((t) => /\bspawnClaude\(/
        .test(t) && !/^\s*(\/\/|\*)/.test(t) && !/function/.test(t));
      return at < 0 ? [] : [{ file: rel, line: at + 1,
        vendor: "Anthropic", what: "Claude command line, not metered",
        price: "see docs/cost/sources.md" }];
    });
}

/** Files that pass a paid call through the gateway (for the report). */
export function meteredFiles(root) {
  return ["tools", "packages"].flatMap((d) => walk(path.join(root, d)))
    .filter((abs) => GATE.test(fs.readFileSync(abs, "utf8")))
    .map((abs) => path.relative(root, abs)).sort();
}

/** Every gap, in file order. */
export const findGaps = (root) => [...seamGaps(root), ...claudeGaps(root)]
  .sort((a, b) => a.file < b.file ? -1 : a.file > b.file ? 1
    : a.line - b.line);
