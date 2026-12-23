// The picture of the client's business on the home screen: their own
// finished piece first, else a picture made for their trade, else none
// (never another client's).
import { withBase } from "../../lib/base-path";
import type { Pic } from "../../screens/parts";
import made from "../../screens/home/pictures.json";
import { asksOf } from "../data/mine-ask";
import { seatFor } from "../data/common";
import type { requireClientPerson } from "../seat";

type Seat = Awaited<ReturnType<typeof requireClientPerson>>;

const IMAGE = /\.(png|jpe?g|webp)$/i;
type Trades = Record<string, { file: string; alt: string }>;

const fileUrl = (client: string, ref: string) => withBase(
  `/api/file/${encodeURIComponent(client)}/${ref.split("/")
    .map(encodeURIComponent).join("/")}`);

async function ownPicture(seat: Seat): Promise<Pic | null> {
  const a = await asksOf(seat, seat.client);
  if (!a.ok) return null;
  for (const x of a.value) {
    if (x.type !== "piece" || x.post.hidden) continue;
    const ref = x.post.media.find((m) => IMAGE.test(m));
    if (ref) {
      return { src: fileUrl(seat.client, ref), kind: "own",
        alt: { text: x.post.words, lang: /[\u0600-\u06FF]/.test(x.post.words)
          ? "ar" : "en" } };
    }
  }
  return null;
}

export const tradeKey = (s: string) => s.trim().toLowerCase()
  .replace(/[^a-z0-9]+/g, "-");

async function tradePicture(seat: Seat): Promise<Pic | null> {
  const s = await seatFor(seat, seat.client,
    ["client-owner", "client-member"]);
  if (!s.ok) return null;
  const p = await s.value.ports.store.get(seat.client, "profile",
    seat.client);
  const hit = p.ok ? (made.trades as Trades)[tradeKey(p.record.sector
    ?? "")] : undefined;
  return hit ? { src: withBase(hit.file), kind: "trade",
    alt: { text: hit.alt, lang: "en" } } : null;
}

export const homePicture = async (seat: Seat): Promise<Pic | null> =>
  await ownPicture(seat) ?? await tradePicture(seat);
