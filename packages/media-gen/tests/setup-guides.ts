// These tests are of other things and use stand-in providers, so they do
// not hang on which maker guides are read, or how long ago (LEDGER 5aw).
// review-guide-door.test.ts turns the real records back on.
import { standInRecords } from "../../../tools/lib/guide-gate.mjs";

standInRecords(true);
