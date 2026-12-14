#!/usr/bin/env node
// A percentage off a recommended price, on what the customer pays.
// VAT applies to the selling price, never to the recommended price.
import { fileURLToPath } from 'node:url';

const r2 = (n) => Math.round(n * 100) / 100;

export function priceBase({ list, listBasis = 'exVat', percentOff,
  vatRate = 0.05, shelf }) {
  const vat = listBasis === 'exVat' ? 1 + vatRate : 1;
  const saleExVat = (list / (listBasis === 'exVat' ? 1 : 1 + vatRate)) *
    (1 - percentOff / 100);
  const sale = saleExVat * (1 + vatRate);
  const shelfPrice = shelf ?? list * vat;
  const saving = shelfPrice - sale;
  const savingPercent = (saving / shelfPrice) * 100;
  return {
    sale: r2(sale),
    shelf: r2(shelfPrice),
    saving: r2(saving),
    savingPercent: r2(savingPercent),
    restate: savingPercent < percentOff / 2,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = priceBase(JSON.parse(process.argv[2] ?? '{}'));
  console.log(`sale ${r.sale} shelf ${r.shelf} saving ${r.saving} ` +
    `(${r.savingPercent}%)${r.restate ? ' RESTATE OR DROP' : ''}`);
}
