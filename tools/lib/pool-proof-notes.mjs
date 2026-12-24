// The words of the page that no number gives.
export const notes = {
  head: ["Made by `node --import tsx tools/pool-proof.mjs --write` from "
    + "the usage", "lines, run files and stored documents under `jobs/`."
    + " The file lists are in", "`w-pool-proof-files.tsv`.",
    "",
    "- served: files in the seat's own packs, and every service's rules "
    + "and order", "  steps.",
    "- whole, part: files that reached a real call, all of it or a cut "
    + "of it.",
    "- used: six words in a row found in that file alone, not in what "
    + "the agent", "  was told about the job, and seen in what it wrote there."
    + " A lower bound: a rule", "  followed in other words is not seen.",
    "- named: files a seat named with a rule whose words are in the work."
    + " Listed", "  only: a claim never makes an agent proved.",
    "- unshown: files a seat named with a rule that is in the file, but whose "
    + "words", "  are not in the work. false: claims of a file not sent or a "
    + "rule not", "  in it.",
    "- said: guides the agent's own answer says it followed. Its word, "
    + "not proof."],
  tail: ["## What the records on file lack", "",
    "- Before today a usage line kept no list of the files carried "
    + "whole or cut.", "  Older lines are rebuilt from passages, guides "
    + "and segments; a segment that", "  has changed since cannot be "
    + "rebuilt, so whole and part are lower bounds.",
    "- No answer text was kept at the door, so most work is judged from "
    + "stored", "  documents and run files only.",
    "- From now the door files both: `pool.carried` on the line and",
    "  beside it (ignored by git). A loop agent's writes are in "
    + "its run file.",
    "- From now each seat also names the files it worked from and the rule;"
    + "", "  the door checks them and records only file names and results.",
    "- Costs are the sum of the usage lines of the stored jobs; a route "
    + "never run", "  has no figure, and none is guessed."],
};
