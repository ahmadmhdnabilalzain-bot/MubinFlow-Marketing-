// A picture reviewed blind is not reviewed: for every picture document,
// its signer's `artifact_read` brings the picture itself into the call.
import { fileCited } from "./inputs-kit";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import {
  marketingCatalogueEntry, type MarketingStep,
} from "@payroll/engine/marketing";
import { loadFixture } from
  "../../../../contract/tests/marketing-fixture";
import { withPictures } from "../../../../vision/src";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

const PNG = new Uint8Array(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB"
  + "CAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpEKgAAAABJRU5ErkJggg==",
"base64"));
const PICTURE_DOCUMENTS = ["design-deliverable", "logo-routes",
  "business-kit", "website-design", "website-build", "website-visuals",
  "website-concept-pictures", "concept-preview"];

const NAME = "docs/made/board.png";
/** A host that holds one picture, made for every document. */
const HOST = { madePictures: () => [NAME],
  pictureFile: (n: string) => n === NAME ? PNG : null };

/** The store asks a period and a key of some documents, none of others:
 * the first shape it takes. */
const CADENCES = [{}, { period: "2026-12" }, { period: "2026-W50" },
  { period: "2026-W50", key: "2026-W50" }, { period: PERIOD },
  { period: PERIOD, key: "2026-W50" }];

/** A stored document, read by its signer on a `kind` step. */
async function read(artifact: string, kind = "sign-off",
  more: object = HOST, body: object = {}) {
  const r = await m2aRig();
  const f = loadFixture(artifact);
  const version = f.envelope.version as number;
  await fileCited(r.ports.store, CLIENT, f as never);
  let made = { ok: false, message: "no shape tried" };
  for (const cadence of CADENCES) {
    made = await r.ports.store.create(CLIENT, "document", { client: CLIENT,
      envelope: { ...f.envelope, client: CLIENT }, ...cadence,
      body: { ...f.body, ...body } } as never) as never;
    if (made.ok) break;
  }
  if (!made.ok) throw new Error(made.message);
  const entry = marketingCatalogueEntry(artifact as never)!;
  const agent = entry.signOff as never;
  const step = { kind, artifact, version, by: agent,
    period: PERIOD } as unknown as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT, agent,
    artifact: artifact as never, step: kind, version,
    todo: marketingTodoOf(step), builtFrom: [], period: PERIOD,
    state: "running" as const, createdAt: "2026-12-06T09:00:00.000Z" };
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const host = withPictures(marketingToolHost(r.ports, flagger, more),
    r.ports.files, mkdtempSync(join(tmpdir(), "seen-")));
  const a = await host.forRun({ client: CLIENT, agent, task, step })
    .call("artifact_read", { client: CLIENT, artifact });
  return a as any;
}

describe("a signer sees what it signs", () => {
  it.each(PICTURE_DOCUMENTS)("%s: the picture reaches the call",
    async (artifact) => {
      const a = await read(artifact);
      expect(a.ok, a.message).toBe(true);
      expect(a.output.images).toHaveLength(1);
      expect(readFileSync(a.output.images[0].path)).toEqual(Buffer.from(PNG));
    });

  it("reads a picture the document itself names", async () => {
    const f = loadFixture("design-deliverable");
    const assets = JSON.parse(JSON.stringify(f.body.assets)
      .replace(/[a-z0-9_]+_img_4x5_en_v1\.jpg/, NAME));
    const a = await read("design-deliverable", "review",
      { pictureFile: HOST.pictureFile }, { assets });
    expect(a.output.madePictures.map((p: { name: string }) => p.name))
      .toContain(NAME);
    expect(a.output.images).toHaveLength(1);
    // the names nobody can show are said, not dropped
    expect(a.output.picturesNotShown.length).toBeGreaterThan(0);
    expect(a.output.picturesNote).toMatch(/not seen/);
  });

  it("says so when no picture of the work was found", async () => {
    const a = await read("website-design", "sign-off", {});
    expect(a.ok, a.message).toBe(true);
    expect(a.output.images).toBeUndefined();
    expect(a.output.picturesNote).toMatch(/you have not seen it/);
  });

  it("shows nothing on a film document (LEDGER 4ox)", async () => {
    const a = await read("video-deliverable");
    expect(a.ok, a.message).toBe(true);
    expect(a.output.madePictures).toBeUndefined();
    expect(a.output.images).toBeUndefined();
  });

  it("shows a maker no pictures with what it reads", async () => {
    const a = await read("website-build", "start");
    expect(a.ok, a.message).toBe(true);
    expect(a.output.images).toBeUndefined();
  });
});
