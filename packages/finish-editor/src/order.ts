// Which pictures a client may adjust: those of their own order only.
// The store is asked for the client's own records, never another's, and
// a file counts only when a post of this client names it.

/** What the editor needs of the host's store (an injected port). */
export type OrderStore = {
  hasJob(client: string, job: string): Promise<boolean>;
  postMedia(client: string): Promise<string[][]>;
};

export type OrderPicture = { client: string; job: string; ref: string };

export type OrderAnswer =
  | { ok: true; pictures: OrderPicture[] }
  | { ok: false; code: "no-job" | "not-yours"; message: string };

const PICTURE = /\.(png|jpe?g|webp)$/i;
const SAFE = /^(?!\/)(?!.*\.\.)[a-z0-9_./-]+$/;

/** The pictures of a client's order, in the order the posts hold them,
 * each once. A job the client does not hold is refused. */
export async function ownPictures(store: OrderStore, client: string,
  job: string): Promise<OrderAnswer> {
  if (!(await store.hasJob(client, job))) {
    return { ok: false, code: "no-job",
      message: "there is no such order for you" };
  }
  const seen = new Set<string>();
  const pictures: OrderPicture[] = [];
  for (const media of await store.postMedia(client)) {
    for (const ref of media) {
      if (!PICTURE.test(ref) || !SAFE.test(ref) || seen.has(ref)) continue;
      seen.add(ref);
      pictures.push({ client, job, ref });
    }
  }
  return { ok: true, pictures };
}

/** One picture of the order, or a refusal: the ref must be one of the
 * client's own order pictures, whatever the caller asked for. */
export async function pictureOf(store: OrderStore, client: string,
  job: string, ref: string): Promise<OrderAnswer> {
  const all = await ownPictures(store, client, job);
  if (!all.ok) return all;
  const one = all.pictures.filter((p) => p.ref === ref);
  return one.length === 1 ? { ok: true, pictures: one }
    : { ok: false, code: "not-yours",
      message: "that picture is not in your order" };
}
