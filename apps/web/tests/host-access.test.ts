// The client's host access for the launch: checked before it is kept,
// sealed, never given back, and the client's own only.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { MarketingSigner } from "@payroll/contract";
import { beforeAll, describe, expect, it } from "vitest";
import { fakeCloudflare } from
  "../../../packages/site-deploy/tests/fake-cloudflare";
import {
  giveAccess, launchOf, removeAccess,
} from "../src/server/data/mine-launch";
import type { Seat } from "../src/server/seat";
import { CLIENT, jobWorld } from "./job-world";

const ACCOUNT = "0123456789abcdef0123456789abcdef";
const TOKEN = "cf-demo-token-Zx81kQ";
const cf = fakeCloudflare();
let w: Awaited<ReturnType<typeof jobWorld>>;
let stranger: Seat;

/** Every byte the host keeps on disk. */
function onDisk(dir: string): string {
  return readdirSync(dir).map((f) => path.join(dir, f)).map((f) =>
    statSync(f).isDirectory() ? onDisk(f) : readFileSync(f, "latin1"))
    .join("\n");
}

async function otherClient(): Promise<Seat> {
  const client = "other-florist";
  const s = w.kit.signIn({ key: "stranger", client, signer: {
    userId: "u-other-1", name: "Other Owner",
    role: "client-owner" } as MarketingSigner });
  if (!s.ok) throw new Error(s.message);
  const r = await w.kit.ports.identity.current(s.session);
  if (!r.ok) throw new Error(r.message);
  return { session: s.session, signer: r.signer, client: r.client,
    reader: "client" };
}

const give = (seat: Seat, over: Partial<{ accountId: string;
  token: string; job: string; client: string }> = {}) =>
  giveAccess(seat, over.client ?? CLIENT, over.job ?? w.job,
    { accountId: over.accountId ?? ACCOUNT, token: over.token ?? TOKEN },
    cf.http);

const view = async (seat: Seat = w.owner) => {
  const r = await launchOf(seat, CLIENT, w.job);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};

beforeAll(async () => {
  w = await jobWorld();
  stranger = await otherClient();
}, 60_000);

describe("giving host access", () => {
  it("refuses a bad account ID or token without a call", async () => {
    expect(await give(w.owner, { accountId: "me@example.test" }))
      .toEqual({ ok: false, code: "account-id" });
    expect(await give(w.owner, { token: "two words" }))
      .toEqual({ ok: false, code: "token-missing" });
    expect(cf.calls).toHaveLength(0);
  });

  it("names the permission the token lacks", async () => {
    cf.deny.paths.add("/d1");
    expect(await give(w.owner))
      .toEqual({ ok: false, code: "scope-too-narrow", rights: ["d1"] });
    cf.deny.paths.clear();
    expect((await view()).access).toBeNull();
  });

  it("says so when the token opens nothing, or is dead", async () => {
    for (const p of ["/pages", "/d1", "/storage", "/workers"]) {
      cf.deny.paths.add(p);
    }
    expect(await give(w.owner))
      .toEqual({ ok: false, code: "nothing-opens" });
    cf.deny.paths.clear();
    cf.deny.tokens.add("dead-token");
    expect(await give(w.owner, { token: "dead-token" }))
      .toEqual({ ok: false, code: "token-rejected" });
  });

  it("keeps a good token sealed and never gives it back", async () => {
    expect(await give(w.owner)).toEqual({ ok: true });
    const v = await view();
    expect(v.access?.held).toBe(true);
    expect(JSON.stringify(v)).not.toContain(ACCOUNT);
    expect(JSON.stringify(v)).not.toMatch(/secret|token/i);
    const r = await w.kit.ports.store.get(CLIENT, "job-host-access",
      w.job);
    expect(r.ok && r.record.secretRef).toBeTruthy();
    expect(JSON.stringify(r)).not.toContain(TOKEN);
    expect(onDisk(process.env["MARKETING_RUN_FOLDER"]!))
      .not.toContain(TOKEN);
  });
});

describe("whose access it is", () => {
  it("refuses another client, to read and to change", async () => {
    for (const r of [await give(stranger),
      await removeAccess(stranger, CLIENT, w.job),
      await launchOf(stranger, CLIENT, w.job)]) {
      expect(r.ok).toBe(false);
    }
    expect(await give(stranger, { client: "other-florist" }))
      .toEqual({ ok: false, code: "no-job" });
    expect((await view()).access?.held).toBe(true);
  });

  it("lets a member read, not give or remove", async () => {
    expect((await view(w.member)).access?.held).toBe(true);
    expect((await give(w.member)).ok).toBe(false);
    expect((await removeAccess(w.member, CLIENT, w.job)).ok).toBe(false);
  });

  it("replaces and removes: the old token is destroyed", async () => {
    const ref = async () => {
      const r = await w.kit.ports.store.get(CLIENT, "job-host-access",
        w.job);
      return r.ok ? r.record.secretRef : undefined;
    };
    const first = (await ref())!;
    const open = (at: string) => w.kit.ports.secrets.open(CLIENT, at,
      w.kit.capabilities.adapter);
    expect(await give(w.owner, { token: `${TOKEN}-2` }))
      .toEqual({ ok: true });
    expect((await open(first)).ok).toBe(false);
    const second = (await ref())!;
    expect(await removeAccess(w.owner, CLIENT, w.job))
      .toEqual({ ok: true });
    expect((await open(second)).ok).toBe(false);
    expect(await ref()).toBeUndefined();
    expect((await view()).access?.held).toBe(false);
    expect(await removeAccess(w.owner, CLIENT, w.job))
      .toEqual({ ok: false, code: "not-held" });
  });
});
