import shopfront from "../../app/art/bakery/shopfront.jpg";
import racks from "../../app/art/bakery/racks.jpg";
import boxes from "../../app/art/bakery/boxes.jpg";
import bowls from "../../app/art/bakery/bowls.jpg";
import parcel from "../../app/art/bakery/parcel.jpg";
import counter from "../../app/art/bakery/counter.jpg";

/** The home's own pictures, each made from the demo client's brief and
 * tagged with its business (tools/app-art.mjs --home, tags.json). */
const BAKERY = { shopfront, racks, boxes, bowls, parcel, counter } as const;
export type BakeryArt = keyof typeof BAKERY;

/** One of those pictures, as a full-bleed ground or a framed photo. */
export function Photo({ name, className }: { name: BakeryArt;
  className?: string }) {
  return <>{/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={BAKERY[name].src} alt="" aria-hidden data-photo={name}
      loading="eager"
      className={`pointer-events-none object-cover ${className ?? ""}`}
    /></>;
}
