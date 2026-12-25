// Pool files that no seat is meant to read, each with its reason. A file
// outside retrieval that is not listed here fails the test.
export const RECORD = {
  "LEDGER.md": "the owner's full ledger; seats get the generated "
    + "rules-in-force digest",
  "org/copy-gate.json": "word lists for the copy gate, which checks the "
    + "copy in code",
  "org/gen-models.json": "the model list the generation code enforces",
  "org/mistakes-of-agents.json": "the register that maps each mistake to "
    + "the code fix and its test",
  "org/pre-make.json": "settings of the gate every make tool asks before "
    + "spending",
};
