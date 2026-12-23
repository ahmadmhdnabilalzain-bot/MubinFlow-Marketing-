// The client of the file gateway (engines/files-gateway): signed
// addresses by bearer token, then plain GET and PUT on them.
export type Http = typeof fetch;

export type GatewayOptions = { base: string; token: string;
  http?: Http };

export type Gateway = ReturnType<typeof gateway>;

export function gateway(o: GatewayOptions) {
  const http = o.http ?? fetch;
  async function sign(key: string, method: "GET" | "PUT", ttl = 7200) {
    const r = await http(`${o.base}/sign`, { method: "POST",
      headers: { authorization: `Bearer ${o.token}`,
        "content-type": "application/json" },
      body: JSON.stringify({ key, method, ttlSeconds: ttl }) });
    if (!r.ok) throw new Error(`sign ${key}: ${r.status}`);
    return ((await r.json()) as { url: string }).url;
  }
  return {
    sign,
    async put(key: string, data: Uint8Array | string) {
      const r = await http(await sign(key, "PUT"), { method: "PUT",
        body: new Blob([data as BlobPart]) });
      if (!r.ok) throw new Error(`upload ${key}: ${r.status}`);
    },
    /** Writes nothing over an object, so none of its content is left.
     * The gateway gives no delete; the empty name expires with the rest. */
    async wipe(key: string) {
      const r = await http(await sign(key, "PUT", 300), { method: "PUT",
        body: new Blob([]) });
      if (!r.ok) throw new Error(`wipe ${key}: ${r.status}`);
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
