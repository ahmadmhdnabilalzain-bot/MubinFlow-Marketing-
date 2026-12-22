// D1 can be restored to an earlier minute for up to 30 days (Time
// Travel), so deleting a row alone does not delete a request. Each held
// request is encrypted under its own key; the key is kept in KV, outside
// D1, and deleted with the request. A restored row then cannot be read.

/** The part of a KV namespace this needs. */
export type Keys = {
  get(k: string): Promise<string | null>;
  put(k: string, v: string, o: { expirationTtl: number }): Promise<void>;
  delete(k: string): Promise<void>;
};

const AES = "AES-GCM";
const bytes = (b64: string) =>
  Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const b64 = (a: Uint8Array) => btoa(Array.from(a,
  (x) => String.fromCharCode(x)).join(""));

const keyOf = (raw: string) => crypto.subtle.importKey("raw", bytes(raw),
  AES, false, ["encrypt", "decrypt"]);

/** `ttl`: seconds after which KV drops a key on its own. */
export function sealer(keys: Keys, ttl: number) {
  return {
    async seal(id: string, text: string): Promise<string> {
      // a repeated send of one id keeps the key the stored row needs
      let raw = await keys.get(id);
      if (!raw) {
        raw = b64(crypto.getRandomValues(new Uint8Array(32)));
        await keys.put(id, raw, { expirationTtl: ttl });
      }
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt({ name: AES, iv },
        await keyOf(raw), new TextEncoder().encode(text));
      return `${b64(iv)}.${b64(new Uint8Array(data))}`;
    },
    /** null when the row cannot be read: the key is gone, not yet
     * readable or not this row's. It never stops the retry run. */
    async open(id: string, sealed: string): Promise<string | null> {
      const raw = await keys.get(id);
      const [iv = "", data = ""] = sealed.split(".");
      if (!raw) return null;
      try {
        const out = await crypto.subtle.decrypt({ name: AES,
          iv: bytes(iv) }, await keyOf(raw), bytes(data));
        return new TextDecoder().decode(out);
      } catch {
        console.error("a held form request cannot be read");
        return null;
      }
    },
    forget: (id: string) => keys.delete(id),
  };
}
