// The client's home shows the month's work as pictures: the posts and
// films of their social orders, the page of a website order, and one
// figure's movement. Read for the seat's own client only; a source
// that refuses is passed on.
import type { Seat } from "../seat";
import { monthWorkOf, pictureOf } from "../social-view";
import { blurOf } from "../picture";
import { conceptImage, conceptsOf } from "./mine-concepts";
import { figuresOf } from "./mine-figures";
import { seatFor, yes, type Result } from "./common";

export type Shape = "post" | "square" | "film" | "page";
export type Work = { key: string; shape: Shape; src: string;
  href: string; day: string; time?: string | undefined;
  /** A platform name, or "website". */
  place: string; waits: boolean;
  /** What the picture shows, for a reader who cannot see it. */
  alt: string;
  /** "en" when `alt` is English, so an Arabic page can say so. */
  altLang?: "en" | undefined;
  /** The blurred stand-in shown in its place while it loads. */
  blur?: string | undefined;
  /** The film itself, when the piece is one. */
  film?: string | undefined };

const SHAPE = { post: "post", carousel: "post", story: "film",
  reel: "film" } as const;
const FILM = /\.(mp4|webm)$/i;

/** The pieces of every order, newest day last. */
async function pieces(seat: Seat, client: string):
Promise<Result<Work[]>> {
  const r = await monthWorkOf(seat, client);
  if (!r.ok) return r;
  return yes(await Promise.all(r.value.filter(({ piece }) => piece.files
    .some((f) => !FILM.test(f))).map(async ({ order, piece: p }) => {
    const n = p.files.findIndex((f) => !FILM.test(f));
    const m = p.files.findIndex((f) => FILM.test(f));
    const still = await pictureOf(seat, client, order, p.id, n);
    const at = `${encodeURIComponent(order)}/${encodeURIComponent(p.id)}`;
    return { key: `${order}/${p.id}`, shape: SHAPE[p.kind],
      src: `/client/messages/piece/${at}?n=${n}`,
      href: `/client/month/${encodeURIComponent(order)}#piece-${p.id}`,
      day: p.day, time: p.time, place: p.platform,
      waits: p.status === "waiting",
      alt: (p.caption.en ?? p.caption.ar ?? "").slice(0, 90),
      altLang: p.caption.en ? "en" as const : undefined,
      blur: still.ok ? await blurOf(still.value) : undefined,
      film: m < 0 ? undefined
        : `/client/messages/piece/${at}?n=${m}` };
  })));
}

/** The website page of an order: the one picked, else the first idea,
 * which then waits for the client. Orders with none give nothing. */
async function pageOf(seat: Seat, client: string, order: string,
  day: string): Promise<Result<Work | null>> {
  const r = await conceptsOf(seat, client, order);
  if (!r.ok) return r.code === "not-found" ? yes(null) : r;
  const { concepts, pick, job } = r.value;
  const c = concepts.find((x) => x.id === pick?.concept) ?? concepts[0];
  if (!c || !job) return yes(null);
  const bytes = await conceptImage(seat, client, job, c.id);
  return yes({ blur: bytes ? await blurOf(bytes) : undefined,
    key: `${order}/page`, shape: "page", src: c.image,
    href: `/client/job/${job}/concepts`, place: "website",
    day: pick?.at.slice(0, 10) ?? day, waits: !pick,
    alt: c.headline.en, altLang: "en" });
}

export type OrderDay = { id: string; period: { start: string } };

export async function homeMonth(seat: Seat, client: string,
  orders: OrderDay[]): Promise<Result<Work[]>> {
  const made = await pieces(seat, client);
  if (!made.ok) return made;
  const all = [...made.value];
  for (const o of orders) {
    const page = await pageOf(seat, client, o.id, o.period.start);
    if (!page.ok) return page;
    if (page.value) all.push(page.value);
  }
  return yes(all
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

export type Trend = { measure: string;
  /** The same standing the figures below show for this measure. */
  actual: number;
  series: { day: string; actual: number | null }[] };

/** The first figure of the last 30 days that has two days to join. */
export async function homeTrend(seat: Seat, client: string):
Promise<Result<Trend | null>> {
  const r = await figuresOf(seat, client, 30);
  if (!r.ok) return r;
  for (const { measure, actual, series } of r.value.targets) {
    if (typeof actual === "number"
      && series.filter((d) => d.actual !== null).length > 1) {
      return yes({ measure, actual, series });
    }
  }
  return yes(null);
}
