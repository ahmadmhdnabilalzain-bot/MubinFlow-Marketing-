import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { MARKETING_VIEWER_HOLD, type MarketingTask }
  from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import type { MarketingFiles, MarketingMedia }
  from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import {
  fakeMedia, fakeViewer,
} from "../../marketing/tests/marketing/media-fake";
import { scriptOf } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { VIDEO_KEY, planned } from
  "../../marketing/tests/marketing/services/w1-kit";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { buildPage } from "../src/page";
import { seedClient } from "../src/seed";
import { CLIENT, ROOT, decisionsOf, tempRun } from "./kit";
import { withUsed } from
  "../../marketing/tests/marketing/services/used-kit";

type Reply = { text: string };
const parse = (r: Reply) => JSON.parse(r.text.slice(r.text.indexOf("{"),
  r.text.lastIndexOf("}") + 1)) as { output: any };

/** The designer renders the final first and cites it, as the product
 * asks; every other agent makes the call its step asks for. */
function video(t: MarketingTask): ModelSession {
  return { run: async (r) => {
    for (const c of withUsed(t, scriptOf(t))!.calls) {
      let input: any = c.input;
      if (c.tool === "artifact_submit" && t.artifact === "video-deliverable"
        && t.key) {
        const made = parse(await r.dispatch("media_render", { piece: t.key,
          route: "scene", source: "<html>seek</html>", mode: "final" }));
        const body = input.document.body;
        const h = MARKETING_VIEWER_HOLD;
        const held = (made.output.checks.answers as { question: string;
          result: string }[]).filter((a) => a.result === "not answered");
        input = { ...input, document: { ...input.document, body: { ...body,
          files: body.files.map((f: object) => ({ ...f,
            fileHash: made.output.fileHash })),
          stillToConfirm: [...(body.stillToConfirm ?? []), ...held.map(
            (a) => ({ item: h.itemPrefix + a.question, heldFor: h.heldFor,
              who: h.who }))] } } };
      }
      await r.dispatch(c.tool, input);
    }
    return { reason: "finished", turns: 2, costMicros: 1000, usage: {
      inputTokens: 100, outputTokens: 50, cachedTokens: 0 } };
  } };
}

const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfF"
  + "cSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="),
(c) => c.charCodeAt(0));

/** The fake renderer, whose analysis names a frame that Files holds. */
function withFrame(f: MarketingFiles): MarketingMedia {
  const m = fakeMedia(f).media;
  return { ...m, analyse: async (client, file) => {
    const a = await m.analyse(client, file);
    const put = await f.put(client, { purpose: "media", bytes: PNG,
      extension: "png" });
    if (!a.ok || !put.ok) return a;
    const frames = a.analysis.parts.frames;
    if (frames.status === "present") {
      frames.frames = frames.frames.map((x) => ({ ...x, ref: put.ref }));
    }
    return a;
  } };
}

describe("one video slot to the client's stop", () => {
  it("renders through media_render and fills the Renders section",
    async () => {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT, session: video,
        media: (f) => withFrame(f),
        viewer: () => fakeViewer({ deaf: true }) });
      if (!o.ok) throw new Error(o.message);
      const p = o.pilot;
      const d = decisionsOf();
      const seeded = await seedClient(p, d);
      expect(seeded.ok).toBe(true);
      await planned({ ports: p.ports } as never);
      let stop = await drive(p, d);
      for (let i = 0; i < 3 && !stop.waiting.some((s) =>
        s.artifact === "video-deliverable"); i += 1) {
        stop = await drive(p, d);
      }
      const l = await p.ports.store.list(CLIENT, "document", (x) =>
        x.envelope.artifact === "video-deliverable");
      expect(l.ok && l.records.length).toBeGreaterThan(0);
      await p.close();
      const built = await buildPage(folder);
      if (!built.ok) throw new Error(built.message);
      const html = readFileSync(built.file, "utf8");
      expect(stop.waiting.some((s) => s.artifact === "video-deliverable"
        && s.kind === "client-approve")).toBe(true);
      for (const part of ["What the viewer answered",
        "Held for the client's own look and listen",
        "carries these holds for the client",
        `calendar slot ${VIDEO_KEY.replace(/-/g, "_")}`,
        'id="analysis-']) expect(html, part).toContain(part);
      const pics = path.join(folder, "page", "pictures");
      expect(existsSync(pics) && readdirSync(pics).length).toBeGreaterThan(0);
    }, 180_000);
});
