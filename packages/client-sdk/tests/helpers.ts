import { createClient, memoryStore, type ClientOptions } from "../src";
import { mockApi, type Clock } from "./mock-server";

export const BASE = "http://x/marketing/api/v1";

export function setup(o: Partial<ClientOptions> = {},
  mock: { role?: string } = {}) {
  const clock: Clock = { now: Date.parse("2026-12-20T08:00:00Z") };
  const api = mockApi(clock, mock);
  const store = o.store ?? memoryStore();
  const client = createClient({ baseUrl: BASE, fetch: api.fetch,
    now: () => clock.now, ...o, store });
  return { clock, api, client, store };
}

export async function signedIn(o: Partial<ClientOptions> = {}) {
  const s = setup(o);
  await s.client.requestCode("owner@olive.example");
  const r = await s.client.verifyCode("owner@olive.example", "123456");
  if (!r.ok) throw new Error("sign-in failed in the test");
  return s;
}
