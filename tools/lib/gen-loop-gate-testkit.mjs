// Only tests open the pre-make gate in code (LEDGER 4tr): the loop's
// scenario takes its unpaused config from here, a test kit.
import { openGate } from "./pre-make.mjs";

/** A pre-make config with visual making unpaused, for fakes only. */
export const unpausedGate = () => openGate();
