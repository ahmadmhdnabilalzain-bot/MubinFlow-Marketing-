// The job page and its cards: a job that is over, a payment the
// checkout refuses, and a job with no order.
import { describe, expect, it, vi } from "vitest";
import { html, state, words } from "./home-orders-kit";

vi.mock("next-intl/server", async () =>
  (await import("./home-orders-kit")).nextIntl());
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "C-1",
    signer: { role: "client-owner", userId: "u" } }) }));
vi.mock("../src/server/data/mine-job", async () => {
  const k = await import("./home-orders-kit");
  return { jobOf: async () => ({ ok: true, value: k.state.job }) };
});
vi.mock("../src/server/data/mine-motion", () => ({
  motionCard: async () => ({ ok: false }) }));
vi.mock("../src/server/data/mine-scene", () => ({
  sceneCard: async () => ({ ok: false }) }));
vi.mock("../src/server/data/mine-backup", () => ({
  backupCard: async () => ({ ok: false }),
  launchWaits: async () => null, launchCopy: async () => null,
  launchPaused: async () => false }));
const launchAsked = vi.hoisted(() => vi.fn());
vi.mock("../src/server/data/mine-launch", () => ({ launchOn: () => true,
  launchOf: async () => { launchAsked(); return { ok: false }; } }));

import { JobApproval, JobChanges, JobPay } from
  "../src/components/client/job-cards";
import { JobHosting } from "../src/components/client/job-hosting";
import { JobProgress } from "../src/components/client/job-progress";
import JobPage from "../src/app/client/job/[job]/page";

const view = (o: object) => ({ paid: false, order: "o1", ended: undefined,
  payable: true, gate: { ok: false, code: "unpaid" }, built: 1,
  approval: null, shown: null, live: null, rounds: [], quality: [],
  job: { kind: "website", title: "Site" }, stage: { rows: [],
    progress: {} }, ...o }) as never;
const pay = async (o: object) =>
  html(await JobPay({ v: view(o), job: "J", client: "C-1" }));

describe("4: a job that is over", () => {
  it.each(["delivered", "closed"])("%s says nothing of a build",
    async (ended) => {
      for (const paid of [true, false]) {
        const h = await pay({ ended, paid, gate: { ok: true } });
        expect(words(h)).not.toContain("The build can start");
        expect(h).not.toContain('data-testid="pay-link"');
      }
    });
});

describe("a closed job asks for nothing more", () => {
  const changes = async (o: object) => {
    const h = await JobChanges({ v: view(o), job: "J", client: "C-1" });
    return h === null ? "" : html(h);
  };
  it("invites no change, and keeps what was asked", async () => {
    expect(await changes({ ended: "closed" })).toBe("");
    const asked = await changes({ ended: "closed", rounds: [
      { round: 1, request: "Bigger logo", done: true }] });
    expect(asked).toContain("Bigger logo");
    expect(asked).not.toContain("<form");
    expect(words(asked)).not.toContain("Write what should change");
    expect(words(await changes({}))).toContain("Write what should change");
  });
  it.each([["closed", 0], ["delivered", 1], [undefined, 1]])(
    "%s: the hosting form shows %i times", async (ended, times) => {
      state.job = view({ ended }) as never;
      const page = await JobPage({ params: Promise.resolve({ job: "J" }),
        searchParams: Promise.resolve({}) });
      const kids = [(page as { props: { children: unknown } }).props
        .children].flat(3) as { type?: unknown }[];
      expect(kids.filter((k) => k?.type === JobHosting)).toHaveLength(
        times as number);
    });
});

describe("7: a payment the checkout refuses", () => {
  it("says what is needed first, with its link", async () => {
    const h = await pay({ payable: false, need: {
      code: "brief-not-confirmed", href: "/client/brief" } });
    expect(words(h)).toContain("Confirm your brief first");
    expect(h).toContain('href="/client/brief"');
    expect(h).not.toContain('data-testid="pay-link"');
  });
  it("says the price is not set", async () => {
    const h = words(await pay({ payable: false,
      need: { code: "no-price", href: null } }));
    expect(h).toContain("The price is not set yet");
  });
});

describe("approval and a job with no order", () => {
  it.each([[0, false], [1, true]])("unpaid with %i builds: asks %s",
    async (built, asks) => {
      // payment holds the build; a site that is built (our own has no
      // paid order) must never be left without its approve button
      const h = await JobApproval({ v: view({ built }), job: "J",
        client: "C-1" });
      expect((h === null ? "" : await html(h)).includes("<form"))
        .toBe(asks);
    });
  it("tells the progress there is no order", async () => {
    state.job = view({ order: undefined }) as never;
    const page = await JobPage({ params: Promise.resolve({ job: "J" }),
      searchParams: Promise.resolve({}) });
    const found: Record<string, unknown>[] = [];
    const walk = (n: unknown) => {
      if (Array.isArray(n)) return n.forEach(walk);
      const e = n as { type?: unknown; props?: Record<string, unknown> };
      if (!e?.props) return;
      if (e.type === JobProgress) found.push(e.props);
      walk(e.props["children"]);
    };
    walk(page);
    expect(found[0]?.["noOrder"]).toBe(true);
    expect(found[0]?.["payHref"]).toBeUndefined();
  });
});

describe("we never launch a client's site (4qt, 4rz)", () => {
  it("asks no access to their host, whatever host they named", async () => {
    state.job = view({ hosting: { host: "cloudflare",
      domain: "demo.example", registrar: "Demo" } }) as never;
    await JobPage({ params: Promise.resolve({ job: "J" }),
      searchParams: Promise.resolve({}) });
    expect(launchAsked).not.toHaveBeenCalled();
  });
});
