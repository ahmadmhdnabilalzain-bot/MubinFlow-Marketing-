import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost, marketingSeedClient } from "../../src/marketing";
import { fx, uid } from "./kit";

const A = "demo-bakery", B = "demo-cafe";
const value = fc.stringMatching(/^[A-Za-z0-9]{20,48}$/);

/** Everything the package says or holds after a run that used `v`. */
async function everything(v: string): Promise<string[]> {
  const host = marketingMemoryHost();
  await marketingSeedClient(host);
  const { ports, capabilities } = host;
  const out: string[] = [];
  const say = (x: unknown) => out.push(JSON.stringify(x));
  const sealed = (await ports.secrets.seal(A, { purpose: "platform-token",
    value: v })) as any;
  say(sealed);
  say(await ports.secrets.open(B, sealed.ref, capabilities.adapter));
  say(await ports.secrets.open(A, sealed.ref, {} as never));
  say(await ports.secrets.open(A, "secret:none:abcdef", capabilities.adapter));
  say(await ports.secrets.seal(A, { purpose: "BAD", value: v }));
  say(await ports.secrets.forget(B, sealed.ref, capabilities.adapter));
  const linked = await ports.connector.link(capabilities.link, B, {
    platform: "instagram",
    wayIn: "client-key", credential: v, accountLabelData: "acct",
    consents: [] });
  say(linked);
  say(await ports.connector.refresh(capabilities.link, B, "instagram"));
  say(await ports.connector.publish(capabilities.worker, B, {
    idempotencyKey: "idem-key-1", post: fx("post", B, { id: uid(50) }) }));
  say(await ports.connector.accountState(B, "instagram"));
  say(host.test.connector.callLog());
  for (const c of [A, B]) say(await ports.store.list(c, "connection"));
  say(await ports.store.operatorViewClientIds());
  say(await ports.audit.list(B));
  say(await ports.notify.list(B, { kind: "operator" }));
  say(await ports.connector.unlink(capabilities.link, B, "instagram"));
  say(ports);
  say(host.test);
  say(host);
  say(capabilities);
  return out;
}

describe("a sealed value never appears in anything the package gives",
  () => {
    it("holds for random values, errors, logs and JSON forms", async () => {
      await fc.assert(fc.asyncProperty(value, async (v) => {
        for (const text of await everything(v)) {
          expect(text).not.toContain(v);
        }
      }), { numRuns: 40 });
    });
    it("opens only for the capability, as the control", async () => {
      const host = marketingMemoryHost();
      const s = (await host.ports.secrets.seal(A, {
        purpose: "platform-token", value: "control-value-1234567890" })) as any;
      const ok = await host.ports.secrets.open(A, s.ref,
        host.capabilities.adapter);
      expect(ok).toEqual({ ok: true, value: "control-value-1234567890" });
    });
  });
