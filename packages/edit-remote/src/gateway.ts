// The client of the file gateway (engines/files-gateway): signed
// addresses by bearer token, plain GET and PUT on them, and a delete.
// Every call has a time limit.
import { limitedFetch } from "../../../tools/lib/within.mjs";

export type Http = typeof fetch;

/** A signature is one small answer; a film may take long to move. */
export const SIGN_MS = 30_000;
export const MOVE_MS = 600_000;

export type GatewayOptions = { base: string; token: string;
  http?: Http; signMs?: number; moveMs?: number };

export type Gateway = ReturnType<typeof gateway>;

export function gateway(o: GatewayOptions) {
  const raw = o.http ?? fetch;
  const http = limitedFetch(raw, o.moveMs ?? MOVE_MS, "file gateway");
  const signer = limitedFetch(raw, o.signMs ?? SIGN_MS, "file gateway sign");
  const ask = (route: string, body: object) => signer(`${o.base}/${route}`,
    { method: "POST", headers: { authorization: `Bearer ${o.token}`,
      "content-type": "application/json" }, body: JSON.stringify(body) });
  async function sign(key: string, method: "GET" | "PUT", ttl = 7200) {
    const r = await ask("sign", { key, method, ttlSeconds: ttl });
    if (!r.ok) throw new Error(`sign ${key}: ${r.status}`);
    return ((await r.json()) as { url: string }).url;
  }
  /** Writes nothing over an object, so none of its content is left. */
  async function wipe(key: string) {
    const r = await http(await sign(key, "PUT", 300), { method: "PUT",
      body: new Blob([]) });
    if (!r.ok) throw new Error(`wipe ${key}: ${r.status}`);
  }
  return {
    sign,
    wipe,
    /** Deletes the object, so nothing stays at its address. A gateway
     * that cannot delete yet has the content written over instead. */
    async remove(key: string) {
      try {
        const r = await ask("delete", { key });
        if (!r.ok) throw new Error(`delete ${key}: ${r.status}`);
      } catch (e) {
        console.warn(`${(e as Error).message}; writing over ${key}`);
        await wipe(key);
      }
    },
    async put(key: string, data: Uint8Array | string) {
      const r = await http(await sign(key, "PUT"), { method: "PUT",
        body: new Blob([data as BlobPart]) });
      if (!r.ok) throw new Error(`upload ${key}: ${r.status}`);
    },
    /** The object, or null where it is not there yet. */
    async get(key: string): Promise<Uint8Array | null> {
      const r = await http(await sign(key, "GET", 300));
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`download ${key}: ${r.status}`);
      return new Uint8Array(await r.arrayBuffer());
    },
  };
}
