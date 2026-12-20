// Importing this opens the generation loop for the whole test file
// (LEDGER 4ty, 4ua): a test kit's scripted sessions run through the
// loop with a review that adjusts nothing. Only test kits import it;
// tools/gen-loop-scan.test.mjs fails any other file that does.
import { injectLoop } from "./gen-loop-session.mjs";
import { openLoop } from "./gen-loop-testkit.mjs";

injectLoop(openLoop());
