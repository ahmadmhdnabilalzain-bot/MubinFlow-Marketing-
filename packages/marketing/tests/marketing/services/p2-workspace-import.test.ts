// `site_workspace` act `import`: the host reads this client's own
// file, judges its type and size, and hands the bytes to the workspace.
import { describe, expect, it } from "vitest";
import { MARKETING_WORKSPACE_LIMITS } from "@payroll/contract";
import {
  marketingFlagger, marketingScriptedClassifier,
} from "../../../src/marketing";
import type { MarketingWorkspaceHost }
  from "../../../src/marketing/services/toolhost-workspace-types";
import { marketingToolWorkspace }
  from "../../../src/marketing/services/toolhost-workspace";
import { CLIENT, said } from "./m2a-kit";
import { ask, t9Rig } from "./t9-kit";

type Put = { path: string; bytes: Uint8Array };
/** The source the fake frame set names. */
const SOURCE = { ref: "" };

function host(puts: Put[], n = 1): MarketingWorkspaceHost {
  return {
    act: async () => ({ ok: true, n, data: {} }),
    putBytes: async (_c, path, bytes) => {
      puts.push({ path, bytes });
      return { ok: true, n, data: { imported: path } };
    },
    putFrames: async (_c, path, bytes, held) => {
      if (!await held(SOURCE.ref)) {
        return { ok: false, n, code: "refused", message: "no such source" };
      }
      puts.push({ path, bytes });
      return { ok: true, n, data: { imported: path } };
    },
    builtFiles: () => [], resolvePreview: () => null,
      ownsUrl: () => false,
  };
}

async function rig(puts: Put[], agent = "web-developer") {
  const r = await t9Rig();
  const run = await r.run(agent, "client-brief", null);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const env = { ports: r.ports, flagger, run: { client: CLIENT,
    agent: agent as never, task: run.task, step: run.step },
  opts: { workspace: host(puts) } };
  const put = async (client: string, ext: string, bytes: Uint8Array,
    purpose: "media" | "customer-list" = "media") => {
    const f = await r.ports.files.put(client, { purpose, bytes,
      extension: ext });
    if (!f.ok) throw new Error("fixture file not stored");
    return f.ref;
  };
  return { env: env as never, put };
}
const call = (env: never, ref: string, path: string) =>
  marketingToolWorkspace(env, { act: "import", ref, path });
const PNG = new Uint8Array([137, 80, 78, 71, 1, 2, 3]);

describe("site_workspace import", () => {
  it("copies this client's file to the workspace, bytes intact",
    async () => {
      const puts: Put[] = [];
      const { env, put } = await rig(puts);
      const ref = await put(CLIENT, "png", PNG);
      const a = ask(await call(env, ref, "public/hero.png"));
      expect(a.ok, a.message).toBe(true);
      expect(a.output).toMatchObject({ act: "import", call: 1,
        imported: "public/hero.png" });
      expect(puts).toEqual([{ path: "public/hero.png", bytes: PNG }]);
    });
  it("refuses another client's file, in words", async () => {
    const puts: Put[] = [];
    const { env, put } = await rig(puts);
    const ref = await put("other-client-9", "png", PNG);
    const a = ask(await call(env, ref, "a.png"));
    expect(said(a)).toMatch(/^other-client: that file is not this client/);
    expect(puts).toEqual([]);
  });
  it("refuses a file kept for another purpose, such as a list",
    async () => {
      const puts: Put[] = [];
      const { env, put } = await rig(puts);
      const ref = await put(CLIENT, "json", PNG, "customer-list");
      expect(said(ask(await call(env, ref, "a.json"))))
        .toMatch(/^action-refused: only a picture/);
      expect(puts).toEqual([]);
    });
  it("refuses a file that is not there, in words", async () => {
    const puts: Put[] = [];
    const { env } = await rig(puts);
    const a = ask(await call(env, `${CLIENT}/media/none.png`, "a.png"));
    expect(said(a)).toMatch(/^no-such-document: no such file/);
    expect(puts).toEqual([]);
  });
  it.each([["exe", "a.exe"], ["html", "a.html"], ["js", "a.js"]])(
    "refuses a %s", async (ext, path) => {
      const puts: Put[] = [];
      const { env, put } = await rig(puts);
      const ref = await put(CLIENT, ext, PNG);
      expect(said(ask(await call(env, ref, path))))
        .toMatch(/^bad-input: an import is one of/);
      expect(puts).toEqual([]);
    });
  it("refuses a path whose type differs from the file's", async () => {
    const puts: Put[] = [];
    const { env, put } = await rig(puts);
    const ref = await put(CLIENT, "png", PNG);
    expect(said(ask(await call(env, ref, "a.jpg"))))
      .toMatch(/^bad-input: the path must end in the same type/);
    expect(puts).toEqual([]);
  });
  it("refuses a file over the size limit", async () => {
    const puts: Put[] = [];
    const { env, put } = await rig(puts);
    const big = new Uint8Array(
      MARKETING_WORKSPACE_LIMITS.maxImportBytes + 1);
    const ref = await put(CLIENT, "glb", big);
    expect(said(ask(await call(env, ref, "m.glb"))))
      .toMatch(/^over-size: an import holds at most 25000000/);
    expect(puts).toEqual([]);
  });
  it("is for the web developer only", async () => {
    const puts: Put[] = [];
    const { env, put } = await rig(puts, "copywriter");
    const ref = await put(CLIENT, "png", PNG);
    expect(said(ask(await call(env, ref, "a.png"))))
      .toMatch(/^not-your-document/);
    expect(puts).toEqual([]);
  });
  it("tells a refusal of the workspace as data", async () => {
    const { env, put } = await rig([]);
    const e = env as { opts: { workspace: MarketingWorkspaceHost } };
    e.opts.workspace.putBytes = async () => ({ ok: false, n: 61,
      code: "over-quota", message: "this task has made 60 of 60 imports" });
    const ref = await put(CLIENT, "png", PNG);
    expect(said(ask(await call(env, ref, "a.png"))))
      .toBe("over-quota: this task has made 60 of 60 imports");
  });
});

describe("site_workspace import of a frame set", () => {
  const TAR = new Uint8Array([1, 2, 3]);
  it("hands the set and its folder over once, its source held",
    async () => {
      const puts: Put[] = [];
      const { env, put } = await rig(puts);
      SOURCE.ref = await put(CLIENT, "mp4", PNG);
      const ref = await put(CLIENT, "tar", TAR);
      const a = ask(await call(env, ref, "public/seq"));
      expect(a.ok, a.message).toBe(true);
      expect(puts).toEqual([{ path: "public/seq", bytes: TAR }]);
    });
  it.each([
    ["another client's", "other-client-9", "media"],
    ["a list, not art", CLIENT, "customer-list"],
  ] as const)("refuses a source that is %s", async (_n, who, purpose) => {
    const puts: Put[] = [];
    const { env, put } = await rig(puts);
    SOURCE.ref = await put(who, "mp4", PNG, purpose);
    const ref = await put(CLIENT, "tar", TAR);
    expect(said(ask(await call(env, ref, "public/seq"))))
      .toMatch(/^action-refused: no such source/);
    expect(puts).toEqual([]);
  });
  it("refuses another client's set", async () => {
    const puts: Put[] = [];
    const { env, put } = await rig(puts);
    const ref = await put("other-client-9", "tar", TAR);
    expect(said(ask(await call(env, ref, "public/seq"))))
      .toMatch(/^other-client/);
  });
});
