// Outside talent client price (LEDGER 4hp, replacing the 4ga bands)
// and shoot price (4gc). Usage:
//   node creator-price.mjs <creator_price_aed>
//   node creator-price.mjs --shoot <line_aed> [<line_aed> ...]
// Creator, photographer, videographer: their price x 1.2, flat; the
// margin is price x 0.2. Never x 5. Shoot: lines + 20 per cent.
import { pathToFileURL } from "node:url";

export function creatorMargin(price) {
  if (!(price > 0)) throw new Error("price must be positive");
  return price * 0.2;
}

export function creatorPrice(price) {
  const margin = creatorMargin(price);
  return { creator: price, margin, client: price + margin };
}

export function shootPrice(lines) {
  const sum = lines.reduce((a, b) => a + b, 0);
  if (!(sum > 0)) throw new Error("lines must sum above zero");
  return { lines: sum, margin: sum * 0.2, client: sum * 1.2 };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  const o = a[0] === "--shoot"
    ? shootPrice(a.slice(1).map(Number)) : creatorPrice(Number(a[0]));
  console.log(JSON.stringify(o));
  console.log("payout column: state due on success or as it stands");
}
