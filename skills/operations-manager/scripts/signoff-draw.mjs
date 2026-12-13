#!/usr/bin/env node
// Weekly sign-off draw on the constraint stage.
// usage: node signoff-draw.mjs --stage-hours H --available H
//          --signoff "approver:items:minutes" [--signoff ...]
import { fileURLToPath } from "node:url";

const r3 = (x) => Math.round(x * 1000) / 1000;

export function draw({ stageHours, available, signoffs }) {
  const perApprover = {};
  for (const s of signoffs) {
    const h = (s.items * s.minutes) / 60;
    perApprover[s.approver] = r3((perApprover[s.approver] || 0) + h);
  }
  const drawHours = r3(Object.values(perApprover).reduce((a, b) => a + b, 0));
  const newHours = r3(stageHours + drawHours);
  const newLoad = r3(newHours / available);
  const oldLoad = r3(stageHours / available);
  return { perApprover, drawHours, newHours, oldLoad, newLoad,
    over100: newLoad >= 1 };
}

export function report(d) {
  const rows = Object.entries(d.perApprover)
    .map(([k, v]) => `  ${k}: ${v} h`);
  return ["sign-off draw per week:", ...rows,
    `draw ${d.drawHours} h; stage hours now ${d.newHours}`,
    `load ${(d.oldLoad * 100).toFixed(1)}% -> `
      + `${(d.newLoad * 100).toFixed(1)}%`
      + (d.over100 ? " (at or over 100%: the queue grows)" : "")].join("\n");
}

function parse(argv) {
  const o = { signoffs: [] };
  for (let i = 0; i < argv.length; i += 2) {
    const k = argv[i].slice(2), v = argv[i + 1];
    if (k === "signoff") {
      const [approver, items, minutes] = v.split(":");
      o.signoffs.push({ approver, items: +items, minutes: +minutes });
    } else o[k] = +v;
  }
  return { stageHours: o["stage-hours"], available: o.available,
    signoffs: o.signoffs };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(report(draw(parse(process.argv.slice(2)))));
}
