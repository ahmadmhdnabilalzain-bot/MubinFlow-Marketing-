// Signed, short-lived links for the picture viewer (LEDGER 4kv). A client
// sees a watermarked preview only through the viewer: there is no
// address of the file in the page, and a link stops working within
// minutes. A signed link is HMAC-SHA256 over "job.expiry" under a key
// the server holds. This is not a lock on the picture: a screenshot of
// the screen stays possible, and the marks in the preview are what
// protect it.
import { createHmac, timingSafeEqual } from "node:crypto";

/** The longest a link lives, in seconds. */
export const PREVIEW_LINK_MAX_SECONDS = 300;

const JOB = /^[A-Za-z0-9-]{1,40}$/;
export const isJob = (v: string) => JOB.test(v);

const mac = (key: string, job: string, expires: number) =>
  createHmac("sha256", key).update(`${job}.${expires}`).digest("base64url");

/** A link token for one job: `<expiry seconds>.<signature>`. */
export function signPreviewLink(key: string, job: string, now: number,
  ttl = 180): string {
  if (!key) throw new Error("the preview link key is not set");
  if (!isJob(job)) throw new Error("the job number is not valid");
  const expires = Math.floor(now / 1000)
    + Math.min(Math.max(1, ttl), PREVIEW_LINK_MAX_SECONDS);
  return `${expires}.${mac(key, job, expires)}`;
}

/** Whether a token is valid for the job now. Never throws. */
export function verifyPreviewLink(key: string, job: string, token: string,
  now: number): boolean {
  if (!key || !isJob(job)) return false;
  const [exp, sig, ...rest] = token.split(".");
  const expires = Number(exp);
  if (rest.length > 0 || !sig || !Number.isInteger(expires)) return false;
  const left = expires - Math.floor(now / 1000);
  if (left <= 0 || left > PREVIEW_LINK_MAX_SECONDS) return false;
  const want = Buffer.from(mac(key, job, expires));
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got);
}
