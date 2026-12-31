// The approval binds to what the job page showed: the button carries the
// fingerprint, the click is refused unless it is what stands, and the
// inbox is filed only as a hash.
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { prerender } from "react-dom/static";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { passFloor } from
  "../../../packages/marketing/tests/marketing/floor-kit";
import { JobApproval } from "../src/components/client/job-cards";
import { Refusal } from "../src/components/refusal";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import en from "../src/messages/en.json";
import { CLIENT, jobWorld, dropSamplePictures } from "./job-world";

vi.mock("next-intl/server", () => ({
  getLocale: async () => "en",
  getTranslations: async (ns: string) => {
    const m = ns.split(".").reduce<unknown>((o, k) => (o as Record<string,
      unknown>)[k], en) as Record<string, string>;
    const t = (k: string) => m[k]!;
    t.has = (k: string) => k in m;
    return t;
  } }));
vi.mock("../src/app/client/job/[job]/actions", () => ({
  approveFinal: async () => undefined, askChange: async () => undefined,
  chooseMotionAction: async () => undefined }));

type W = Awaited<ReturnType<typeof jobWorld>>;
const INBOX = "enquiries@kestrel.example";
const root = mkdtempSync(path.join(tmpdir(), "approve-shown-"));
const dir = path.join(root, CLIENT);
const settings = (id: string) => writeFileSync(
  path.join(dir, "build.server.json"), JSON.stringify({ form: { id } }));
let w: W;

beforeAll(async () => {
  w = await jobWorld();
  mkdirSync(path.join(dir, "build"), { recursive: true });
  writeFileSync(path.join(dir, "build", "index.html"), "<html></html>");
  settings("contact");
  writeFileSync(path.join(dir, "order.json"), JSON.stringify({
    jobNumber: w.job, hosting: { inbox: INBOX },
    records: [{ artifact: "website-build", buildDir: "build" }] }));
  vi.stubEnv("MARKETING_ORDERS_DIR", root);
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const put = await createCited(w.kit.ports.store, CLIENT, {
    client: CLIENT, jobNumber: w.job, envelope: { ...base, client: CLIENT,
      version: 40, status: "signed-off", signOff: {
        by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  if (!put.ok) throw new Error(put.message);
  await dropSamplePictures(w.kit);
  await passFloor({ store: w.kit.ports.store, now: () =>
    new Date().toISOString() }, CLIENT, w.job, 40);
}, 120_000);
afterAll(async () => {
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true, force: true });
  await w?.kit.close();
});

const view = async () => {
  const r = await jobOf(w.owner, CLIENT, w.job);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};
const click = (shown?: string) => {
  const f = new FormData();
  if (shown !== undefined) f.set("shown", shown);
  return jobAct(w.owner, CLIENT, w.job, "approveFinal", f);
};
const card = async () => new Response((await prerender(await JobApproval(
  { v: await view(), job: w.job, client: CLIENT }))).prelude).text();
const records = async () => {
  const r = await w.kit.ports.store.list(CLIENT, "job-approval",
    (x) => x.jobNumber === w.job);
  return r.ok ? r.records.map((x) => x.record) : [];
};

describe("the approval binds to what the page showed", () => {
  it.each([["no field", undefined], ["an empty one", ""],
    ["one we never served", "a".repeat(64)]])("refuses a click with %s",
    async (_n, shown) => {
      expect(await click(shown))
        .toMatchObject({ ok: false, code: "approve-again" });
      expect(await records()).toEqual([]);
    });

  it("refuses the click of a page opened before a change", async () => {
    const old = (await view()).shown!;
    expect(await card()).toContain(`value="${old}"`);
    settings("other");
    expect(await click(old))
      .toMatchObject({ ok: false, code: "approve-again" });
    expect(await records()).toEqual([]);
  });

  it("files what was shown, the inbox as a hash only", async () => {
    const shown = (await view()).shown!;
    expect(await click(shown)).toEqual({ ok: true });
    const [r] = await records();
    expect(r).toMatchObject({ fingerprint: shown,
      inbox: expect.stringMatching(/^[0-9a-f]{64}$/) });
    expect(JSON.stringify(r)).not.toContain(INBOX);
    expect(await card()).not.toContain("<form");
    expect(await click(shown)).toMatchObject({ code: "exists" });
  });

  it("asks again after a change, for the same version", async () => {
    settings("third");
    const html = await card();
    expect(html).toContain(en.app.job.approveAgain);
    expect(html).toContain("<form");
    const shown = (await view()).shown!;
    expect(await click(shown)).toEqual({ ok: true });
    expect((await view()).approval).toMatchObject({ fingerprint: shown,
      version: 40 });
    expect(await records()).toHaveLength(2);
  });

  it("is given again where the order's approval names no build",
    async () => {
      const last = (await records()).map((r) => r.at).sort().at(-1)!;
      const file = path.join(dir, "order.json");
      const order = JSON.parse(readFileSync(file, "utf8")) as object;
      writeFileSync(file, JSON.stringify({ ...order,
        approved: { at: last, version: 40 } }));
      const shown = (await view()).shown!;
      expect(await card()).toContain("<form");
      expect(await click(shown)).toEqual({ ok: true });
      expect(await records()).toHaveLength(3);
      // once given, it is not asked a third time
      expect(await card()).not.toContain("<form");
      expect(await click(shown)).toMatchObject({ code: "exists" });
    });
});

describe("an approval while a change is open", () => {
  it("says the change comes first", async () => {
    const put = await w.kit.ports.store.create(CLIENT, "job-adjustment", {
      client: CLIENT, jobNumber: w.job, round: 1, request: "Bigger title",
      askedAt: new Date().toISOString(), done: false });
    if (!put.ok) throw new Error(put.message);
    settings("fourth");
    const r = await click((await view()).shown!);
    expect(r).toMatchObject({ ok: false, code: "change-first" });
    const html = new Response((await prerender(await Refusal(
      { code: "change-first", message: "" }))).prelude);
    expect(await html.text()).toContain("being made first");
  });
});
