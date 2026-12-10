// Stand-ins for the trend reader: the same made-up key and scripted
// provider as kit.ts. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { marketingMintCapabilities }
  from "../../marketing/src/marketing/ports/capability";
import { createTrendReader } from "../src";
import type { Bounds } from "../src";
import { NOW, scripted, type Route } from "./kit";

export async function trendRig(over: { token?: boolean; bounds?: Bounds;
  now?: string; routes?: Route[] } = {}) {
  const host = marketingMemoryHost();
  const token = randomUUID();
  const sealed: any = over.token === false ? undefined
    : await host.ports.secrets.seal("operator",
      { purpose: "public-provider", value: token });
  const minted: any = marketingMintCapabilities({}, ["public-provider"]);
  const s = scripted(...(over.routes ?? []));
  const clock = { ...host.ports.clock,
    now: async () => ({ ok: true as const, instant: over.now ?? NOW }) };
  const reader = createTrendReader({ clock, http: s.http,
    ...(over.bounds ? { bounds: over.bounds } : {}),
    keys: { secrets: host.ports.secrets, cap: minted.capabilities.adapter,
      holder: "operator", slot: { name: "public-provider-token",
        ...(sealed ? { ref: sealed.ref as string } : {}) } } });
  return { reader, token, seen: s.seen };
}
