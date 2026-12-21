// Writes org/element-library/ui-elements-gaplib-layout.json from the
// real checks. Run: node --import tsx <this file>.
import { writeRecords } from "../kit-records";
import { UNIT, verdicts } from "./unit";

await writeRecords(UNIT, verdicts);
