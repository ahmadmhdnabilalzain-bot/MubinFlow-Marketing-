// Checks an answer against the contract's shapes.
import { expect } from "vitest";
import { MarketingFileRef, MarketingRenderOutput } from "@payroll/contract";
import { CLIENT } from "./kit";
import type { rig } from "./kit";

type Files = ReturnType<typeof rig>["files"];

/** The answer is the contract's output; every reference is a file the
 * client holds; frames carry times. */
export async function expectRendered(files: Files, answer: unknown,
  mode: "stills" | "draft" | "final") {
  const a = answer as { ok: boolean; rendered?: unknown; message?: string };
  expect(a.ok, a.message).toBe(true);
  const o = MarketingRenderOutput.parse(a.rendered);
  const refs = [...o.frames.map((f) => f.ref),
    ...(o.file ? [o.file] : []), ...(o.contactSheet ? [o.contactSheet] : [])];
  for (const r of refs) {
    expect(MarketingFileRef.safeParse(r).success).toBe(true);
    const got = await files.read(CLIENT, r);
    expect(got.ok && got.bytes.length > 0).toBe(true);
  }
  expect(o.contactSheet).toBeDefined();
  expect(o.frames.length).toBeGreaterThan(0);
  expect(o.file !== undefined).toBe(mode !== "stills");
  // the stored film has no edit list: it can be sent as it was watched
  const film = o.file ? await files.read(CLIENT, o.file) : null;
  if (film?.ok) {
    expect(Buffer.from(film.bytes).includes("edts")).toBe(false);
  }
  return o;
}
