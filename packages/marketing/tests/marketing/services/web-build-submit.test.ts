// The web developer files the website build through the real tool
// door: pages that fail the site checks, or nothing built, are refused
// at submit and nothing is stored.
import { describe, expect, it } from "vitest";
import { said, submission } from "./m2a-kit";
import { ask } from "./mk-kit";
import { t9Rig } from "./t9-kit";

const BAD = [{ path: "index.html", content: "<html><body></body></html>" }];

async function submit(files: { path: string; content: string }[],
  drop: string[] = []) {
  const workspace = { builtFiles: async () => files } as never;
  const r = await t9Rig({ workspace });
  const { host } = await r.run("web-developer", "website-build", null);
  const sent = submission("website-build", 1, "draft") as
    { document: { body: Record<string, unknown> } };
  for (const k of drop) delete sent.document.body[k];
  const answer = ask(await host.call("artifact_submit", sent));
  const stored = await r.ports.store.list(r.client, "document", (d) =>
    d.envelope.artifact === "website-build");
  return { answer, stored: stored.ok ? stored.records.length : -1 };
}

describe("artifact_submit: the website build and its site checks", () => {
  it("is refused when the built pages fail, and nothing is stored",
    async () => {
      const { answer, stored } = await submit(BAD);
      expect(answer.ok).toBe(false);
      expect(said(answer)).toMatch(/Content-Security-Policy/);
      expect(stored).toBe(0);
    });
  it("is refused where nothing is built", async () => {
    const { answer, stored } = await submit([]);
    expect(answer.ok).toBe(false);
    expect(said(answer)).toMatch(/nothing is built to check/);
    expect(stored).toBe(0);
  });
  it("is refused without its grade and review loop (4ji)", async () => {
    const { answer, stored } = await submit(BAD, ["grade", "reviewLoop"]);
    expect(said(answer)).toMatch(/Grade and ## Review loop are both needed/);
    expect(stored).toBe(0);
  });
});
