// One send of an enquiry. A try with no answer (a time-out, a lost line,
// a page that is not our handler) keeps its id, so a resend can never
// double; a held one was refused for good under that id and takes a
// new one. A card number is never sent.
import { hasCard } from "../../../../site-forms/src/card";

/** Sends older than a day are refused, so a page left open counts as
 * opened 23 hours ago at most. */
export const FRESH_MS = 23 * 3_600_000;
const WAIT_MS = 20_000;

export type Sent = { state: "sent" | "failed"; words: string;
  newId: boolean };

const fields = (f: HTMLFormElement) => new URLSearchParams(
  [...new FormData(f)].map(([k, v]) => [k, String(v)]));

export const holdsCard = (f: HTMLFormElement): boolean =>
  [...fields(f)].some(([k, v]) => !/(At|Ms|Id)$/.test(k) && hasCard(v));

export async function send(f: HTMLFormElement): Promise<Sent> {
  const words = (k: "sent" | "failed") => f.dataset[k] ?? "";
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(),
    Number(f.dataset.timeout) || WAIT_MS);
  try {
    const r = await fetch(f.getAttribute("action") as string,
      { method: "POST", body: fields(f), signal: stop.signal });
    const a = await r.json() as
      { ok?: boolean; code?: string; notice?: string };
    if (r.ok && a.ok === true) {
      return { state: "sent", words: words("sent") || a.notice || "",
        newId: true };
    }
    return { state: "failed", words: a.notice || words("failed"),
      newId: a.code === "held" };
  } catch {
    return { state: "failed", words: words("failed"), newId: false };
  } finally { clearTimeout(timer); }
}
