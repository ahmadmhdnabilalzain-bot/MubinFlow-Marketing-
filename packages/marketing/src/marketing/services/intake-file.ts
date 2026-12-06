// One attached file, read: through the Files port, into text through
// the reader, cut and cleaned. Nothing here stores anything.
import type {
  MarketingIntakeFileReason, MarketingIntakePorts,
  MarketingIntakePurpose, MarketingIntakeSettings,
} from "./intake-types";
import { marketingIntakeText } from "./intake-text";

/** A file read: its text ready to keep, or the reason it was refused. */
export type MarketingIntakeRead =
  | { ok: true; ref: string; purpose: MarketingIntakePurpose;
    text: string; leftOut: number; cut: boolean }
  | { ok: false; ref: string; reason: MarketingIntakeFileReason };

/** The sentence the client is shown for a reason. */
export const MARKETING_INTAKE_MESSAGES: Record<
  MarketingIntakeFileReason, string> = {
  "not-found": "We could not find that file.",
  "too-large": "That file is larger than we can read.",
  "kind-not-allowed": "That kind of file cannot be used here.",
  unreadable: "We could not read any text from that file.",
  empty: "That file has no text we can keep.",
  "too-many": "Too many files are already attached.",
};

const extensionOf = (ref: string): string => {
  const m = /\.([a-z0-9]{1,8})$/.exec(ref);
  return m ? (m[1] as string) : "";
};

const fail = (ref: string, reason: MarketingIntakeFileReason):
MarketingIntakeRead => ({ ok: false, ref, reason });

/** Reads one file of a client into text, or says why not. */
export async function marketingIntakeRead(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
  file: { purpose: MarketingIntakePurpose; ref: string },
): Promise<MarketingIntakeRead> {
  const { ref, purpose } = file;
  const extension = extensionOf(ref);
  if (!s.allowedExtensions.includes(extension)) {
    return fail(ref, "kind-not-allowed");
  }
  const got = await ports.files.read(client, ref);
  // Another client's file is answered as one that is not there.
  if (!got.ok) return fail(ref, "not-found");
  if (got.bytes.length > s.maxBytes) return fail(ref, "too-large");
  if (purpose === "logo") {
    return { ok: true, ref, purpose, text: "", leftOut: 0, cut: false };
  }
  const said = await s.reader({ bytes: got.bytes, extension, purpose })
    .catch(() => ({ ok: false as const, reason: "unreadable" as const }));
  if (!said.ok) {
    return fail(ref, said.reason === "unsupported"
      ? "kind-not-allowed" : "unreadable");
  }
  const t = marketingIntakeText(String(said.text), s.maxText);
  if (t.text === "") return fail(ref, "empty");
  return { ok: true, ref, purpose, ...t };
}
