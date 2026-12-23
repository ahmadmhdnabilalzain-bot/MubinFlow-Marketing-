// Checks a channel mix against each channel's floor (M14).
// A channel below its minimum monthly spend cannot be read, so the
// mix is unsound however the shares look. Floors come from the
// platform or seller on the day; they are inputs, not built in.
// Usage: node mix-floor.mjs budget name:share:floor ...

import { pathToFileURL } from 'node:url';

export function mixFloor({ budget, channels }) {
  if (!(budget > 0) || !Array.isArray(channels) || !channels.length) {
    return { ok: false, reason: 'budget and channels are required' };
  }
  const total = channels.reduce((s, c) => s + c.share, 0);
  if (Math.abs(total - 1) > 0.01) {
    return { ok: false, reason: `shares sum to ${total.toFixed(2)}, not 1` };
  }
  const rows = channels.map((c) => ({
    name: c.name,
    spend: Math.round(budget * c.share),
    floor: c.floor,
    below: budget * c.share < c.floor,
  }));
  const below = rows.filter((r) => r.below).map((r) => r.name);
  const minFloor = Math.min(...channels.map((c) => c.floor));
  const maxChannels = Math.max(1, Math.floor(budget / minFloor));
  return {
    ok: below.length === 0,
    rows, below, maxChannels, channels: channels.length,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [b, ...rest] = process.argv.slice(2);
  const channels = rest.map((s) => {
    const [name, share, floor] = s.split(':');
    return { name, share: Number(share), floor: Number(floor) };
  });
  console.log(JSON.stringify(mixFloor({ budget: Number(b), channels }),
    null, 2));
}
