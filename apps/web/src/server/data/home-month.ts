// The client's home shows the month's work as pictures: the posts and
// films of their social orders, and the page of a website order. Read
// for the seat's own client only; a source that refuses is passed on.
import type { Seat } from "../seat";
import { monthWorkOf } from "../social-view";
import { conceptsOf } from "./mine-concepts";
import { seatFor, yes, type Result } from "./common";

export type Shape = "post" | "square" | "film" | "page";
export type Work = { key: string; shape: Shape; src: string;
  href: string; day: string; time?: string | undefined;
  /** A platform name, or "website". */
  place: string; waits: boolean;
  /** What the picture shows, for a reader who cannot see it. */
  alt: string };

const SHAPE = { post: "post", carousel: "post", story: "film",
  reel: "film" } as const;
const FILM = /\.(mp4|webm)$/i;

/** The pieces of every order, newest day last. */
async function pieces(seat: Seat, client: string):
Promise<Result<Work[]>> {
  const r = await monthWorkOf(seat, client);
  if (!r.ok) return r;
  return yes(r.value.flatMap(({ order, piece: p }) => {
    const n = p.files.findIndex((f) => !FILM.test(f));
    if (n < 0) return [];
    const at = `${encodeURIComponent(order)}/${encodeURIComponent(p.id)}`;
    return [{ key: `${order}/${p.id}`, shape: SHAPE[p.kind],
      src: `/client/messages/piece/${at}?n=${n}`,
      href: `/client/month/${encodeURIComponent(order)}#piece-${p.id}`,
      day: p.day, time: p.time, place: p.platform,
      waits: p.status === "waiting",
      alt: (p.caption.en ?? p.caption.ar ?? "").slice(0, 90) }];
  }));
}

/** The website page of an order: the one picked, else the first idea,
 * which then waits for the client. Orders with none give nothing. */
async function pageOf(seat: Seat, client: string, order: string,
  day: string): Promise<Work | null> {
  const r = await conceptsOf(seat, client, order);
  if (!r.ok) {
    if (r.code === "not-found") return null;
    throw new Error(`concepts of ${order}: ${r.code} ${r.message}`);
  }
  const { concepts, pick, job } = r.value;
  const c = concepts.find((x) => x.id === pick?.concept) ?? concepts[0];
  if (!c || !job) return null;
  return { key: `${order}/page`, shape: "page", src: c.image,
    href: `/client/job/${job}/concepts`, place: "website",
    day: pick?.at.slice(0, 10) ?? day, waits: !pick,
    alt: c.headline.en };
}

export type OrderDay = { id: string; period: { start: string } };

export async function homeMonth(seat: Seat, client: string,
  orders: OrderDay[]): Promise<Result<Work[]>> {
  const made = await pieces(seat, client);
  if (!made.ok) return made;
  const pages = await Promise.all(orders.map((o) =>
    pageOf(seat, client, o.id, o.period.start)));
  return yes([...made.value, ...pages.flatMap((p) => p ? [p] : [])]
    .sort((a, b) => `${a.day} ${a.time ?? ""}`
      .localeCompare(`${b.day} ${b.time ?? ""}`)));
}

/** The client's business name, as their sign-up holds it. */
export async function businessOf(seat: Seat, client: string):
Promise<string | null> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return null;
  const a = await s.value.ports.store.get(client, "signup-account",
    client);
  return a.ok ? a.record.business : null;
}

/** The name of the month the newest piece falls in, or this month's. */
export function monthOfWorks(lang: "en" | "ar", works: Work[]): string {
  const day = works.at(-1)?.day;
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-AE-u-nu-latn"
    : "en-GB", { month: "long", timeZone: "UTC" })
    .format(day ? new Date(`${day}T00:00:00Z`) : new Date());
}
