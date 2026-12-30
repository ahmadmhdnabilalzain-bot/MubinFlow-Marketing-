// The door refuses a citation that is not on file aloud, and its words
// tell the agent what to do: never leave the source out to get through.
import { expect, it } from "vitest";
import { m2aRig, runFor, said, submission } from "./services/m2a-kit";

it("refuses the agent's submit and says what to do then", async () => {
  const r = await m2aRig();
  const run = await runFor(r, "marketing-strategist", "start",
    "marketing-strategy");
  const sent: any = submission("marketing-strategy", 1, "for-review");
  sent.document.envelope.builtFrom = [
    ...sent.document.envelope.builtFrom,
    { artifact: "research-dossier", version: 9 }];
  const a = await run.host.call("artifact_submit", sent);
  expect(a.ok).toBe(false);
  expect(said(a)).toMatch(/research-dossier v9, which is not on file/);
  expect(said(a)).toContain("find the filed document with artifact_read "
    + "and cite that version");
  expect(said(a)).toContain("say it is missing and escalate");
  expect(said(a)).toContain("Never leave a source out to get the write "
    + "through");
});
