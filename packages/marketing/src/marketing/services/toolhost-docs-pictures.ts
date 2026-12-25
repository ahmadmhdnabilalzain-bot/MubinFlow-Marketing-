// A reviewer or signer must see what it judges: the pictures a document
// names come with it when such a seat reads it. A name is a client file
// or, where the host can read them, a file of the order. What cannot be
// shown is said, so nothing is passed unseen. Film documents attach
// nothing: no Claude call is given frames of a film (LEDGER 4ox).
import { marketingOk } from "../ports";
import type {
  MarketingToolAnswer, MarketingToolEnv,
} from "./toolhost-types";

const JUDGING = ["review", "sign-off", "approve", "return"];
export const MARKETING_FILM_DOCUMENTS = ["video-deliverable", "rough-cut",
  "grade-pass", "sound-pass", "composite-pass"];
const PICTURE = /^[^\s:*?"<>|]+\.(png|jpe?g|webp)$/i;
/** More than one call shows; the rest are listed by name. */
const MOST = 24;

/** Every picture name anywhere in a document, first to last, once. */
export function marketingPictureNames(value: unknown): string[] {
  const out = new Set<string>();
  const look = (v: unknown): void => {
    if (typeof v === "string") {
      if (v.length <= 300 && PICTURE.test(v)) out.add(v);
    } else if (v && typeof v === "object") Object.values(v).forEach(look);
  };
  look(value);
  return [...out];
}

/** The client file holding the named picture, or null. */
async function refOf(env: MarketingToolEnv, name: string):
  Promise<string | null> {
  const has = await env.ports.files.read(env.run.client, name);
  if (has.ok) return name;
  const bytes = env.opts.pictureFile?.(name);
  if (!bytes) return null;
  const ext = name.split(".").pop()!.toLowerCase();
  const put = await env.ports.files.put(env.run.client, {
    purpose: "evidence", bytes,
    extension: ext === "jpeg" ? "jpg" : ext });
  return put.ok ? put.ref : null;
}

/** The image files of the assets made on the document's job. */
async function assetRefs(env: MarketingToolEnv, job: string | undefined):
  Promise<string[]> {
  if (!job) return [];
  const l = await env.ports.store.list(env.run.client, "media-asset",
    (a) => a.jobNumber === job);
  if (!l.ok) return [];
  return l.records.map((r) => r.record.master ?? "")
    .filter((f) => PICTURE.test(f));
}

/** `answer` with the pictures of the made thing, for a judging seat:
 * those the document names, those of its job's assets and those the
 * host holds for it. None found is said, never passed over. */
export async function marketingWithPictures(env: MarketingToolEnv,
  doc: { envelope: { artifact: string }; body: unknown;
    jobNumber?: string | undefined },
  answer: MarketingToolAnswer): Promise<MarketingToolAnswer> {
  if (!answer.ok || !JUDGING.includes(env.run.step.kind)
    || MARKETING_FILM_DOCUMENTS.includes(doc.envelope.artifact)) {
    return answer;
  }
  const names = [...new Set([...marketingPictureNames(doc.body),
    ...await assetRefs(env, doc.jobNumber),
    ...env.opts.madePictures?.(doc.envelope.artifact) ?? []])];
  const pictures: { ref: string; name: string }[] = [];
  const notShown: string[] = names.slice(MOST);
  for (const name of names.slice(0, MOST)) {
    const ref = await refOf(env, name);
    if (ref) pictures.push({ ref, name });
    else notShown.push(name);
  }
  const note = notShown.length ? "you have not seen these: do not pass "
    + "what rests on them" : pictures.length === 0 ? "no picture of what "
    + "this document describes was found: you have not seen it" : null;
  return marketingOk({ output: { ...answer.output as object,
    madePictures: pictures,
    ...(notShown.length ? { picturesNotShown: notShown } : {}),
    ...(note ? { picturesNote: note } : {}) } });
}
