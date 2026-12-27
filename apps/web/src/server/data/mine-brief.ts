// The confirmed brief, read back to the client in plain words (LEDGER
// 4qp): what we make, the pages, the languages and the vision, from
// the intake chat the client already had. Only the seat's own client.
import { marketingChatKey } from "@payroll/contract";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";

export type BriefView = { state: "none" | "drafting" | "ready"
  | "approved"; make: string[]; pages: string[]; languages: string[];
  /** `list`: the print of the list shown, sent back with a yes. */
  list: string; vision: string; approvedAt: string | null };

const OWN = ["client-owner", "client-member"] as const;
const LIST = /[\n,;،•·]+/;
const words = (v: string | undefined) => (v ?? "").split(LIST)
  .map((x) => x.trim()).filter(Boolean).slice(0, 30);

type Chat = { status: string; ready: boolean; confirmedAt?: string;
  deliverables?: { list: string[]; sha256: string };
  floor: Record<string, { value: string }>;
  brief: Record<string, string> };

/** The vision: the brief's own words when the agent wrote them, else
 * why the client chose us and the feel they want, as they said it. */
function visionOf(c: Chat): string {
  const own = Object.entries(c.brief).find(([k]) => /vision/i.test(k));
  if (own) return own[1];
  return [c.floor["whyUs"]?.value, c.floor["feel"]?.value]
    .filter(Boolean).join(" ");
}

export function readBrief(c: Chat): BriefView {
  const f = (k: string) => c.floor[k]?.value;
  const approved = c.status !== "open";
  const state = approved ? "approved" as const
    : c.ready ? "ready" as const : "drafting" as const;
  return { state, make: c.deliverables?.list ?? [],
    list: c.deliverables?.sha256 ?? "",
    pages: words(f("pages")), languages: words(f("language")),
    vision: visionOf(c), approvedAt: c.confirmedAt ?? null };
}

/** The client's brief, or "none" when no chat was opened. */
export async function briefOf(seat: Seat, client: string,
  service = "website"):
Promise<Result<BriefView>> {
  const k = await seatFor(seat, client, OWN);
  if (!k.ok) return k;
  const g = await k.value.ports.store.get(client, "intake-chat",
    marketingChatKey(client, service));
  if (!g.ok) {
    return g.code === "not-found" ? yes({ state: "none" as const,
      make: [], pages: [], languages: [], vision: "",
      approvedAt: null, list: "" }) : no(g.code, g.message);
  }
  return yes(readBrief(g.record as unknown as Chat));
}
