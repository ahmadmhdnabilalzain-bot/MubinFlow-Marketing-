// A paper's whole text, kept in Files and cut into parts the agent
// asks for one at a time, so nothing is silently cut. Every part is
// screened and sorted here, before any agent reads it; a part the
// screen or the sorter does not clear is held, which means every
// statement in it counts as a claim until a person has looked.
import type { MarketingIntakeRead as Record } from "@payroll/contract";
import { marketingNoTry } from "./chat-silence";
import { marketingSortNotes } from "./intake-sort";
import type { MarketingIntakeRead } from "./intake-file";
import type {
  MarketingIntakePorts, MarketingIntakeSettings,
} from "./intake-types";

/** The text cut into parts of at most `size` characters, at line ends
 * where it can be; a longer line is cut where it stands. */
export function marketingIntakeSplit(text: string, size: number): string[] {
  const parts: string[] = [];
  let cur = "";
  for (const line of text.split("\n")) {
    for (let i = 0; i === 0 || i < line.length; i += size) {
      const piece = line.slice(i, i + size);
      if (cur !== "" && cur.length + 1 + piece.length > size) {
        parts.push(cur); cur = "";
      }
      cur = cur === "" ? piece : `${cur}\n${piece}`;
    }
  }
  if (cur !== "") parts.push(cur);
  return parts.length === 0 ? [""] : parts;
}

/** What one record holds: parts of a paper, claims of a part (the
 * contract's ceilings). */
const PARTS_HELD = 200;
const CLAIMS_HELD = 60;

/** The parts of a paper: of `size` characters, larger where the record
 * could not otherwise hold them all. */
function partsOf(full: string, size: number) {
  let chars = size;
  let parts = marketingIntakeSplit(full, chars);
  while (parts.length > PARTS_HELD) {
    chars = Math.ceil(chars * parts.length / PARTS_HELD) + 1;
    parts = marketingIntakeSplit(full, chars);
  }
  return { chars, parts };
}

async function oneGoes(
  s: MarketingIntakeSettings, client: string, part: string,
): Promise<{ held: boolean; claims: string[] }> {
  if (!s.sorter) return { held: true, claims: [] };
  // no answer on a paper: the part is held for a person to look, for
  // no clock reads a kept paper again
  const sorted = await marketingSortNotes({ sorter: s.sorter,
    screen: s.screen ?? (async () => false) }, client, part)
    .catch((e: unknown) => {
      if (marketingNoTry(e)) return null;
      throw e;
    });
  if (!sorted) return { held: true, claims: [] };
  const claims = sorted.filter((x) => x.kind === "claim")
    .map((x) => x.text);
  // More claims than a part's record holds: the part is held, so every
  // statement in it counts as a claim; none is dropped.
  const held = sorted.some((x) => x.held) || claims.length > CLAIMS_HELD;
  return { held, claims: held ? [] : claims };
}

/** Keeps a read paper's whole text in Files and says how it was read;
 * null when the text is all in the kept material and no field was
 * found, or when Files would not keep it. */
export async function marketingIntakeParts(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
  r: Extract<MarketingIntakeRead, { ok: true }>,
): Promise<Record | null> {
  if (r.purpose === "logo") return null;
  if (r.full.length <= r.text.length && r.fields.length === 0) return null;
  const put = await ports.files.put(client, { purpose: "other",
    bytes: new TextEncoder().encode(r.full), extension: "txt" });
  if (!put.ok) return null;
  const cut = partsOf(r.full, s.partChars);
  const parts = [];
  for (const p of cut.parts) parts.push(await oneGoes(s, client, p));
  return { ref: r.ref, textRef: put.ref, chars: r.full.length,
    partChars: cut.chars, parts,
    fields: r.fields.map((f) => ({ ...f,
      basis: "given by the client, not checked" as const })) };
}
