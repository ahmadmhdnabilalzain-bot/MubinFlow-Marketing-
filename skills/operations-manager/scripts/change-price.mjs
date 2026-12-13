#!/usr/bin/env node
// Prices the out-of-scope hours and the over-volume hours.
// usage: node change-price.mjs --rate AED --in H --over H --out H
//          [--extras AED] [--over-extras AED]
// Price is the cost sheet x 5 (4ch). There is no discount option.
import { fileURLToPath } from "node:url";

const MULTIPLE = 5;

export function price(o) {
  if ("discount" in o) throw new Error("no discount: price is cost x 5");
  const { rate, inScope = 0, over = 0, out = 0 } = o;
  const outCost = out * rate + (o.extras || 0);
  const overCost = over * rate + (o.overExtras || 0);
  return {
    inScopeHours: inScope,
    outCost, outPrice: outCost * MULTIPLE,
    overCost, overPrice: overCost * MULTIPLE,
    totalCost: outCost + overCost,
    totalPrice: (outCost + overCost) * MULTIPLE,
  };
}

export function report(p) {
  return [
    `in scope: ${p.inScopeHours} h, not priced`,
    `out of scope: cost AED ${p.outCost}, price AED ${p.outPrice}`,
    `over volume: cost AED ${p.overCost}, price AED ${p.overPrice}`,
    `total: cost AED ${p.totalCost}, price AED ${p.totalPrice}`,
    `contrast only: AED ${p.totalCost} of cost was worked unpaid`,
  ].join("\n");
}

function parse(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) o[argv[i].slice(2)] = argv[i + 1];
  if ("discount" in o) return { discount: o.discount };
  return { rate: +o.rate, inScope: +(o.in || 0), over: +(o.over || 0),
    out: +(o.out || 0), extras: +(o.extras || 0),
    overExtras: +(o["over-extras"] || 0) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(report(price(parse(process.argv.slice(2)))));
}
