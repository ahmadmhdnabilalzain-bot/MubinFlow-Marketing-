// The client's film upload, as the browser does it (4wj): ask the
// server where to send the file, send it there with its progress
// shown, then ask the server to check what arrived. The words of a
// refusal are the server's; nothing here makes up a reason. The two
// seams (`call`, `put`) are the browser's `fetch` and an XHR, so a test
// can stand in for both.
export type Sent = { ok: true; ref: string; size: number;
  /** For the paid ads: why a ticked platform would not take it. */
  unfit?: string[] } | { ok: false; why: string };

export type Seams = {
  call(path: string, body: object): Promise<{ status: number; json:
    Record<string, unknown> }>;
  put(to: { url: string; headers: Record<string, string> }, file: File,
    onProgress: (sent: number, total: number) => void):
  Promise<{ status: number }>;
};

const WHY_NET = "The file could not be sent. Check your connection and "
  + "send it again.";
const text = (v: unknown, d: string) => typeof v === "string" && v ? v : d;

/** Sends one file; `onProgress` is told how far it has gone. */
export async function sendFilm(file: File, s: Seams,
  onProgress: (sent: number, total: number) => void = () => undefined,
  as: { use?: "ad-media" | "ad-logo" | "ad-film";
    platforms?: string[] } = {}):
Promise<Sent> {
  try {
    const a = await s.call("/client/upload", { name: file.name,
      size: file.size });
    if (a.status !== 200 || a.json.ok !== true) {
      return { ok: false, why: text(a.json.why, WHY_NET) };
    }
    const put = await s.put({ url: String(a.json.url), headers:
      (a.json.headers ?? {}) as Record<string, string> }, file,
    onProgress);
    if (put.status < 200 || put.status > 299) {
      return { ok: false, why: put.status === 403
        ? "The address for this file has expired. Choose the file again."
        : WHY_NET };
    }
    const f = await s.call("/client/upload/finish",
      { upload: a.json.upload, ...as });
    if (f.status !== 200 || f.json.ok !== true) {
      return { ok: false, why: text(f.json.why, WHY_NET) };
    }
    return { ok: true, ref: String(f.json.ref), size: Number(f.json.size),
      ...(Array.isArray(f.json.unfit)
        ? { unfit: f.json.unfit.map(String) } : {}) };
  } catch { return { ok: false, why: WHY_NET }; }
}

/** The browser's seams: `fetch` for the calls, an XHR for the send (it
 * reports progress). The send goes with the cookies only for our own
 * address, never for a store's. */
export const browserSeams = (base = ""): Seams => ({
  call: async (path, body) => {
    const r = await fetch(`${base}${path}`, { method: "POST", headers: {
      "content-type": "application/json" }, body: JSON.stringify(body) });
    return { status: r.status, json: await r.json().catch(() => ({})) };
  },
  put: (to, file, onProgress) => new Promise((done, fail) => {
    const x = new XMLHttpRequest();
    x.open("PUT", to.url.startsWith("/") ? `${base}${to.url}` : to.url);
    for (const [k, v] of Object.entries(to.headers)) x.setRequestHeader(k, v);
    x.upload.onprogress = (e) => onProgress(e.loaded, e.total || file.size);
    x.onload = () => done({ status: x.status });
    x.onerror = () => fail(new Error("network"));
    x.send(file);
  }),
});
