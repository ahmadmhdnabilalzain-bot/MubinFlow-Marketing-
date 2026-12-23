// The metered session's stand-ins: a sealed key, a request, a reply.
import { marketingMemorySecrets } from "@payroll/marketing/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import type { SessionRequest } from "@payroll/marketing-runner";

export const SECRET = "sk-test-NOT-A-REAL-KEY";

export async function rig(sealed = true) {
  const secrets = marketingMemorySecrets();
  const minted = marketingMintCapabilities({}, ["model-key"]);
  if (!minted.ok) throw new Error("mint");
  const cap = minted.capabilities.adapter;
  let ref: string | undefined;
  if (sealed) {
    const sealed1 = await secrets.seal("operator", { purpose:
      "model-key", value: SECRET });
    if (sealed1.ok) ref = sealed1.ref;
  }
  return { secrets, cap, key: { name: "model-key",
    ...(ref ? { ref } : {}) } };
}

export function request(over: Partial<SessionRequest> = {}) {
  const events: unknown[] = [];
  const calls: string[] = [];
  const r: SessionRequest = { system: "sys", first: "go",
    model: "claude-fable-5-2", tools: [{ name: "look", description: "d",
      inputSchema: { properties: {} } }], native: ["web_search"],
    limits: { maxTurns: 5, maxSeconds: 60, maxCostMicros: 9e9 },
    signal: new AbortController().signal,
    dispatch: async (n) => { calls.push(n); return { text: "seen",
      images: [] }; },
    emit: (e) => { events.push(e); }, ...over };
  return { r, events, calls };
}

export const reply = (j: object, status = 200, headers = {}) => ({ status,
  headers, body: JSON.stringify(j) });
export const usage = { input_tokens: 1000, output_tokens: 200,
  cache_creation_input_tokens: 500, cache_read_input_tokens: 4000 };
