// The needs list and the material of a chat turn (LEDGER 5bw). The
// agent works the list out; the code holds only what must never pass:
// an open must-have, a "met" that no file stands behind, a capture the
// client never allowed, a way round that says nothing.
import {
  MarketingClientWord, MarketingMaterial, MarketingNeed,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingClientRead } from "./client-word";
import { marketingChatAddress } from "./intake-chat-fields";

export type MarketingMaterialClaim = {
  need: string; name: string; address?: string | undefined;
  clientSaid?: unknown;
};

/** The client's own yes to capturing the page, from its latest message:
 * the words, or why there is none. A no takes out what was captured. */
function allowed(st: MarketingIntakeChatState, claim: unknown):
  { words: string } | { why: string; no: boolean } {
  const w = MarketingClientWord.safeParse(claim);
  const why = (x: string, no = false) => ({ why: x, no });
  if (!w.success) {
    return why("give `clientSaid`: `answer`, `words` (the client's whole "
      + "message) and `question` (yours that it answers)");
  }
  const r = marketingClientRead(st.turns, w.data);
  if (!r.ok) return why(r.why);
  if (!r.latest) return why("the client has written since");
  return r.answer === "yes" ? { words: w.data.words }
    : why(`the client's answer is ${r.answer}`, r.answer === "no");
}

/** The contract's ceiling of a capture's permission. */
const PERMISSION_HELD = 400;

/** The upload a claim names, checked, as material; or why not. */
function materialOf(st: MarketingIntakeChatState,
  c: MarketingMaterialClaim, at: string):
  MarketingMaterial | string | { why: string; no: string } {
  const up = st.uploads.find((u) => u.name === c.name);
  if (!up) return `material "${c.name}": no such file was handed over`;
  if (!up.look) return `material "${c.name}": nobody has looked at it`;
  const bad = [...(up.look.own ? [] : ["it is not the client's own"]),
    ...(up.look.sharp ? [] : ["it is not sharp or large enough"]),
    ...(up.look.privateData ? ["it shows private data: ask for a clean "
      + "one"] : [])];
  if (bad.length > 0) return `material "${c.name}": ${bad.join(", ")}`;
  const base = { need: c.need, name: up.name, ref: up.ref, at };
  if (c.address === undefined) {
    return MarketingMaterial.parse({ ...base, source: "client-upload" });
  }
  const address = marketingChatAddress(c.address);
  if (!address) return `material "${c.name}": not a web address`;
  const may = allowed(st, c.clientSaid);
  if ("why" in may) {
    const why = `material "${c.name}": a page is captured only with the `
      + `client's yes in the chat (${may.why})`;
    return may.no ? { why, no: address } : why;
  }
  if (may.words.length > PERMISSION_HELD) {
    return `material "${c.name}": ask for a short yes`;
  }
  return MarketingMaterial.parse({ ...base, source: "public-capture",
    address, permission: may.words });
}

/** Why one need cannot stand as written. */
function needFaults(n: MarketingNeed,
  materials: MarketingMaterial[]): string[] {
  const out: string[] = [];
  if (n.way === "agent" && !n.by) out.push(`need ${n.id}: name the agent `
    + "that decides it (`by`)");
  if (n.way === "cannot" && !n.around) out.push(`need ${n.id}: say how `
    + "the work goes round it openly (`around`)");
  if (n.status === "met" && n.file && n.way !== "cannot"
    && !materials.some((m) => m.need === n.id)) {
    out.push(`need ${n.id} needs a real file: none that passed the look `
      + "is filed for it (`materials`)");
  }
  return out;
}

/** The needs and materials of a turn, taken together. */
export function marketingNeedsTaken(st: MarketingIntakeChatState,
  t: { needs?: unknown; materials?: MarketingMaterialClaim[] | undefined },
  at: string) {
  const problems: string[] = [];
  let materials = [...(st.materials ?? [])];
  for (const c of t.materials ?? []) {
    const m = materialOf(st, c, at);
    if (typeof m === "string") { problems.push(m); continue; }
    if ("why" in m) {
      // a no is no refusal of the turn: the capture goes, the need waits
      materials = materials.filter((x) => x.address !== m.no);
      continue;
    }
    if (!materials.some((x) => x.need === m.need && x.ref === m.ref)) {
      materials.push(m);
    }
  }
  let needs = st.needs;
  if (t.needs !== undefined) {
    const p = MarketingNeed.array().safeParse(t.needs);
    if (!p.success) {
      problems.push(`needs: ${p.error.issues.slice(0, 3).map((i) =>
        `${i.path.join(".")} ${i.message}`).join("; ")}`);
    } else needs = p.data;
  }
  problems.push(...(needs ?? []).flatMap((n) => needFaults(n, materials)));
  const changed = JSON.stringify([needs, materials])
    !== JSON.stringify([st.needs, st.materials ?? []]);
  return { needs, materials, changed, problems };
}

/** Why the needs do not allow the hand-over: none worked out, or a
 * must-have still open, each named. */
export function marketingNeedsProblems(st: MarketingIntakeChatState):
string[] {
  if (!st.needs || st.needs.length === 0) return ["the needs of this "
    + "order are not worked out (`needs`)"];
  const open = st.needs.filter((n) => n.must && n.status === "open");
  return open.length === 0 ? [] : [`still needed before work starts: ${
    open.map((n) => `${n.what} (${n.id})`).join("; ")}`];
}

/** The brief's section that tells later agents what does not exist, so
 * that nothing is invented in its place. */
export function marketingNotAvailable(st: MarketingIntakeChatState):
Record<string, string> {
  const gone = (st.needs ?? []).filter((n) => n.way === "cannot");
  if (gone.length === 0) return {};
  return { "Not available: never invent": gone.map((n) =>
    `${n.what}: ${n.around}`).join(" | ") };
}
