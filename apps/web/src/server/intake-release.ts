// The release gate of this host, loaded by Node itself (it reads the
// interview's files to tell whether the passing round is still theirs).
// The owner's own client is the one `org/gate.json` names; every other
// client of the web app pays.
import { fileURLToPath } from "node:url";
import { marketingIntakeRelease } from "@payroll/marketing/marketing";
import gate from "../../../../org/gate.json" with { type: "json" };
import { releaseProblems } from "../../../../tools/lib/practice-gate.mjs";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

export const hostRelease = (model: string) => marketingIntakeRelease({
  kindOf: (client) =>
    client === gate.ownerSiteClient ? "owner" : "paying",
  problems: async () => releaseProblems(ROOT, model) });
