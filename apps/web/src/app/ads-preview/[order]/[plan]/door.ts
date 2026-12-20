// The ads preview's door to the host (LEDGER 4un): the page's reader
// and the one function that writes the client's acts, loaded by file
// address like the connect page's door.
import { kit } from "../../../../server/host";
import { loadServer } from "../../../../server/load";

const FILE = "../../../../packages/host-prod/src/ads-doors.ts";
export type AdsView = { plan: { id: string; totalAed: number;
  startDate: string; platforms: { platform: string; dailyAed: number;
    days: number; totalAed: number }[] };
creatives: { id: string; platform: string; text: { en: string; ar: string };
  status: string; left: number }[]; moneyAsked: boolean;
moneyApproved: boolean };
export type AdsAct = { kind: "approve-creative"; creative: string }
  | { kind: "revise"; creative: string; note: string }
  | { kind: "approve-money"; plan: string; totalAed: number };
type Door = {
  adsViewOf(h: unknown, c: string, o: string, p: string):
  Promise<AdsView | null>;
  actAds(h: unknown, seat: { client: string; name: string }, o: string,
    a: AdsAct): Promise<{ ok: true } | { ok: false; why: string }>;
};

/** The door and the host it works on; null when the host is not prod. */
export async function adsDoor() {
  const prod = (await kit()).prod;
  if (!prod) return null;
  const m = await loadServer<Door>(FILE);
  return { view: (c: string, o: string, p: string) =>
    m.adsViewOf(prod, c, o, p),
  act: (s: { client: string; name: string }, o: string, a: AdsAct) =>
    m.actAds(prod, s, o, a) };
}
