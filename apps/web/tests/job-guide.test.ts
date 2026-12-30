import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { pdfText } from "../../../packages/web-read/src/pdf";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import type { Seat } from "../src/server/seat";
import { CLIENT, jobWorld } from "./job-world";
import { payByEvent } from "./pay-by-event";

// LEDGER 5ei: the job page asks who hosts the site and whether there
// is one now, and hands the signed-in client the set-up guide as a PDF
// with that host first. No answer: the guide still comes.
let seated: Seat | null = null;
vi.mock("../src/server/api-v1", () => ({
  seatOfRequest: async () => seated }));
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld({ list: true }); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const get = async (lang: string, job = w.job) => {
  const { GET } = await import("../src/app/client/job/[job]/guide/route");
  return GET(new Request(`http://x/client/job/${job}/guide?lang=${lang}`),
    { params: Promise.resolve({ job }) });
};
const textOf = async (r: Response) => {
  const p = await pdfText(new Uint8Array(await r.arrayBuffer()));
  return { pages: p.pages, all: p.text.replace(/\s+/g, " ") };
};
const answer = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return jobAct(w.owner, CLIENT, w.job, "saveHosting", f);
};

describe("the set-up guide on the job page", () => {
  it("asks a sign-in, and gives nothing before delivery", async () => {
    seated = null;
    expect((await get("en")).status).toBe(401);
    seated = w.owner;
    expect((await get("en")).status).toBe(404);
  });
  it("comes with no answer, in English and Arabic", async () => {
    const put = await w.kit.ports.store.create(CLIENT, "job-delivery", {
      client: CLIENT, jobNumber: w.job, version: 1, kind: "zip",
      host: "none-yet", name: "site.zip", stored: "x/site.zip",
      sha256: "0".repeat(64), bytes: 1,
      files: [{ path: "index.html", bytes: 1 }],
      at: new Date().toISOString() } as never);
    expect(put.ok ? "" : put.message).toBe("");
    seated = w.member;
    // as the zip: nothing while the job's order waits for payment
    expect((await get("en")).status).toBe(404);
    await payByEvent(w.w, CLIENT, w.orderId);
    for (const lang of ["en", "ar"]) {
      const r = await get(lang);
      expect(r.status).toBe(200);
      expect(r.headers.get("Content-Type")).toBe("application/pdf");
      expect(r.headers.get("Content-Disposition"))
        .toContain(`website-guide-${lang}.pdf`);
      const t = await textOf(r);
      expect(t.pages).toBeGreaterThan(3);
      expect(t.all).toContain("cPanel");
      expect(t.all).not.toContain("Zed Cloud");
    }
  }, 60_000);
  it("files the two answers, and the guide then names the host",
    async () => {
      const r = await answer({ host: "other", hostedWith: "Zed Cloud",
        hasWebsite: "yes", domain: "kestrel.example" });
      expect(r.ok).toBe(true);
      const v = await jobOf(w.owner, CLIENT, w.job);
      expect(v.ok && v.value.hosting).toMatchObject({
        hostedWith: "Zed Cloud", hasWebsite: true });
      seated = w.owner;
      expect((await textOf(await get("en"))).all).toContain("Zed Cloud");
    }, 60_000);
  it("files neither when both are left unsaid", async () => {
    const r = await answer({ host: "other", hostedWith: " ",
      hasWebsite: "", domain: "kestrel.example" });
    expect(r.ok).toBe(true);
    const v = await jobOf(w.owner, CLIENT, w.job);
    expect(v.ok && v.value.hosting).not.toHaveProperty("hostedWith");
    expect(v.ok && v.value.hosting).not.toHaveProperty("hasWebsite");
  });
  it("finds nothing for another job number", async () => {
    seated = w.owner;
    expect((await get("en", "C-9999-J009")).status).toBe(404);
  });
});
