// Prints the rehearsal's environment as shell exports, for the app.
import { ENV } from "./common";

for (const [k, v] of Object.entries(ENV)) console.log(`export ${k}='${v}'`);
