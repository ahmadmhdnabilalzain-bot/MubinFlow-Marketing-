// The batch a dead process sent and never saved the id of. The provider
// takes no key of ours and lists no `custom_id`, so it is found among the
// batches made since the intent was recorded: each ended one of a single
// request, not already another step's, has its results read for ours.
/** Allowed for the two clocks to differ. */
const SKEW_MS = 10 * 60_000;

/** `url` is the batch endpoint, held by the session that may call it. */
export type FindEnv = { url: string;
  http: (r: { method: "GET" | "POST"; url: string;
  headers: Record<string, string>; signal: AbortSignal }) =>
Promise<{ status: number; body: string }>;
headers: Record<string, string>; sleep: (ms: number) => Promise<void>;
everyMs: number; looks: number;
keep: { owns(id: string): Promise<boolean> } };

type Listed = { id: string; created_at: string; processing_status: string;
  request_counts: Record<string, number> };
/** Its id; none was made; or it cannot be told yet. */
export type Found = { id: string } | "none" | "unknown";

async function read(e: FindEnv, signal: AbortSignal, url: string) {
  const x = await e.http({ method: "GET", url, headers: e.headers, signal });
  return x.status === 200 ? x.body : null;
}

/** Every batch made since then, newest first; null when unreadable. */
async function since(e: FindEnv, signal: AbortSignal, from: number) {
  const out: Listed[] = [];
  for (let after = ""; ;) {
    const body = await read(e, signal, `${e.url}?limit=100${after}`);
    if (body === null) return null;
    const page = JSON.parse(body) as { data: Listed[]; has_more: boolean };
    const recent = page.data.filter((b) => Date.parse(b.created_at) >= from);
    out.push(...recent);
    if (!page.has_more || recent.length < page.data.length) return out;
    after = `&after_id=${page.data.at(-1)!.id}`;
  }
}

async function isOurs(e: FindEnv, signal: AbortSignal, id: string,
  custom: string): Promise<boolean | null> {
  const body = await read(e, signal, `${e.url}/${id}/results`);
  return body === null ? null : body.split("\n").filter(Boolean)
    .some((l) => JSON.parse(l).custom_id === custom);
}

/** One look: ours, none of them, or one that has yet to end. */
async function look(e: FindEnv, signal: AbortSignal, custom: string,
  from: number): Promise<Found | "wait"> {
  const listed = await since(e, signal, from);
  if (!listed) return "unknown";
  let open = false;
  for (const b of listed) {
    const n = Object.values(b.request_counts).reduce((a, c) => a + c, 0);
    if (n !== 1 || await e.keep.owns(b.id)) continue;
    if (b.processing_status !== "ended") { open = true; continue; }
    const ours = await isOurs(e, signal, b.id, custom);
    if (ours === null) return "unknown";
    if (ours) return { id: b.id };
  }
  return open ? "wait" : "none";
}

export async function earlierBatch(e: FindEnv, signal: AbortSignal,
  custom: string, intentAt: number, alive: () => void): Promise<Found> {
  for (let n = 0; n < e.looks && !signal.aborted; n++) {
    const got = await look(e, signal, custom, intentAt - SKEW_MS);
    if (got !== "wait") return got;
    alive();
    await e.sleep(e.everyMs);
  }
  return "unknown";
}
