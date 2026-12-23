// Reads a tool's licence record against what the agency plans to do.
// Kinds: permissive, weak-copyleft, copyleft, network-copyleft,
// source-available. See library/m4/licence-and-hosting.md.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const STOP = 'stop';
const CHECK = 'check';

function sourceAvailable(tool, plan, out) {
  if (tool.kind !== 'source-available') return;
  if (plan.forClients || plan.resell) {
    out.push([STOP, `${tool.name}: licence is not open source and limits `
      + 'use to the agency\'s own business; running it for clients or '
      + 'selling access is outside what was read']);
  }
}

function copyleft(tool, plan, out) {
  if (tool.kind === 'network-copyleft' && plan.modify) {
    out.push([CHECK, `${tool.name}: changed code served to users over a `
      + 'network must be offered to them as source']);
  }
  if (tool.kind === 'copyleft' && plan.modify && plan.resell) {
    out.push([CHECK, `${tool.name}: a changed copy that is passed on `
      + 'carries the same licence']);
  }
}

function parts(tool, plan, out) {
  if (plan.needEe && tool.eeParts) {
    out.push([CHECK, `${tool.name}: the feature sits in a paid-licence `
      + 'part; needs the owner']);
  }
  if (plan.removeBranding && tool.attribution) {
    out.push([STOP, `${tool.name}: licence keeps the original attribution `
      + 'on screen; removing it is outside the licence']);
  }
}

export function fit(tool, plan) {
  const out = [];
  sourceAvailable(tool, plan, out);
  copyleft(tool, plan, out);
  parts(tool, plan, out);
  const verdict = out.some((f) => f[0] === STOP) ? STOP
    : out.length ? CHECK : 'ok';
  return { name: tool.name, verdict, findings: out.map((f) => f[1]) };
}

export function fitAll(tools, plan) {
  return tools.map((t) => fit(t, plan));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const r of fitAll(d.tools, d.plan)) {
    console.log(`${r.name}: ${r.verdict}${r.findings.length
      ? ` (${r.findings.join('; ')})` : ''}`);
  }
}
