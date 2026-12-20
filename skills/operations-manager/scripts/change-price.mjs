#!/usr/bin/env node
// Shows the cost of the out-of-scope hours and the over-volume hours,
// the owner's price for them, the margin and the half-price flag.
// usage: node change-price.mjs --rate AED --in H --over H --out H
//          --price AED [--extras AED] [--over-extras AED]
// PARKED (4qq, 4qy): pricing is parked and there are no change orders.
// A cost-method record only; its output is never shown to a client.
// There is no discount option.
import { fileURLToPath } from "node:url";

export function price(o) {
  if ("discount" in o) throw new Error("no discount: the price is fixed");
  const { rate, inScope = 0, over = 0, out = 0 } = o;
  if (!(o.price > 0)) throw new Error("no price: the owner sets it");
  const outCost = out * rate + (o.extras || 0);
  const overCost = over * rate + (o.overExtras || 0);
  const totalCost = outCost + overCost;
  return {
    inScopeHours: inScope,
    outCost, overCost, totalCost, totalPrice: o.price,
    margin: o.price - totalCost,
    costOverHalf: totalCost * 2 > o.price,
  };
}

export function report(p) {
  return [
    `in scope: ${p.inScopeHours} h, not priced`,
    `out of scope: cost AED ${p.outCost}`,
    `over volume: cost AED ${p.overCost}`,
    `total: cost AED ${p.totalCost}, owner's price AED ${p.totalPrice},`
    + ` margin AED ${p.margin}`,
    p.costOverHalf ? "flag: cost is above half the price"
      : "flag: none; cost is within half the price",
    `contrast only: AED ${p.totalCost} of cost was worked unpaid`,
  ].join("\n");
}

function parse(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) o[argv[i].slice(2)] = argv[i + 1];
  if ("discount" in o) return { discount: o.discount };
  return { rate: +o.rate, inScope: +(o.in || 0), over: +(o.over || 0),
    out: +(o.out || 0), extras: +(o.extras || 0),
    overExtras: +(o["over-extras"] || 0), price: +(o.price || 0) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(report(price(parse(process.argv.slice(2)))));
}
