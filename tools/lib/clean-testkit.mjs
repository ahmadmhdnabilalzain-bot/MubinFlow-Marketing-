// A planted clean pool for the tests: four short pages, three cases and
// their sheets as small files with the right sha256. Nothing is paid.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { useCleanSeams } from "./clean-door.mjs";

export const SITES = ["alpha", "bravo", "charlie"];

const put = (root, f, text) => {
  const p = path.join(root, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text);
};

export function plantPool() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "clean-pool-"));
  const base = "clean-pool/websites";
  for (const d of ["rules", "blacklist", "cheap-look", "standard",
    "finder", "how-to-think", "how-to-build", "how-to-move"]) {
    put(root, `${base}/${d}.md`, `# ${d}\nPlanted ${d} page.\n`);
  }
  const index = {};
  for (const site of SITES) {
    put(root, `${base}/cases/${site}.md`, `# ${site}\n## 1. What it is\n`
      + "- White reading chapters rest the eye between full paintings.\n");
    index[site] = { sheets: ["1-visit", "2-motion", "3-phone"].map((n) => {
      const file = `${site}-${n}.webp`;
      const bytes = `sheet ${file}`;
      put(root, `${base}/pictures/${site}/${file}`, bytes);
      return { file, stored: file, bytes: bytes.length,
        sha256: createHash("sha256").update(bytes).digest("hex") };
    }) };
  }
  put(root, `${base}/pictures.json`, JSON.stringify(index));
  return root;
}

export const choice = {
  cases: SITES.map((site) => ({ site, why: `${site} fits this need` })),
  otherTrade: "bravo",
};

export const TAKEN = "<taken>\nalpha | part 4 | the order of the arrival\n"
  + "</taken>";

/** The planted sheets of a case, as the private store would give them:
 * a missing or altered file throws. */
export const plantedLoad = async (site, { root }) => {
  const index = JSON.parse(fs.readFileSync(path.join(root,
    "clean-pool/websites/pictures.json"), "utf8"));
  return index[site].sheets.map((s) => {
    const f = path.join(root, "clean-pool/websites/pictures", site, s.file);
    if (!fs.existsSync(f)) throw new Error(`${s.file} is missing`);
    const bytes = fs.readFileSync(f);
    if (createHash("sha256").update(bytes).digest("hex") !== s.sha256) {
      throw new Error(`${s.file} is altered`);
    }
    return { file: s.file, sha256: s.sha256, bytes };
  });
};

/** A test file that runs website steps calls this once: the planted
 * pool, its sheets and a true case choice, and nothing is paid. */
export function useTestPool() {
  const root = plantPool();
  useCleanSeams({ root, load: plantedLoad,
    ask: async () => JSON.stringify(choice) });
  return root;
}

/** What a true answer of a clean step adds: its taken lines, and the
 * judge's blacklist block when the call asks for one. */
export const cleanBlocks = (k, lost = false) => (k?.clean ? `\n${TAKEN}${
  k.guides?.includes("<blacklist>") ? `\n<blacklist>\nbeats the cases: ${
    lost ? "no" : "yes"} - seen plainly on the sheets\nnone\n</blacklist>`
    : ""}` : "");

/** The same, read from the words a model session was sent. */
export const cleanBlocksFor = (sent) => cleanBlocks(sent.includes("<taken>")
  ? { clean: true, guides: sent } : null);
