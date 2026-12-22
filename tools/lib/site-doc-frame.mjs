// The frame every website document of this unit carries (the contract's
// envelope), and the date helpers. Pure.
import { uaeToday } from './uae-today.mjs';

export const PRODUCER = { 'website-brief': 'account-manager',
  'measurement-plan': 'marketing-analyst',
  'arabic-brand-sheet': 'arabic-editor',
  'website-copy': 'copywriter' };
export const SIGNER = { 'website-brief': 'operations-manager',
  'measurement-plan': 'account-manager',
  'arabic-brand-sheet': 'creative-director',
  'website-copy': 'creative-director' };
export const REVIEWERS = { 'website-brief': ['marketing-strategist'],
  'website-copy': ['arabic-editor', 'gulf-reader'] };
const BUILT_FROM = {
  'website-brief': ['assessment-website', 'client-brief',
    'website-concept'],
  'measurement-plan': ['client-brief'],
  'arabic-brand-sheet': ['client-brief'],
  'website-copy': ['website-concept', 'arabic-brand-sheet'] };

export const today = () => uaeToday(Date.now());

export const openItem = (item, owner = 'client') => ({ item:
  item.slice(0, 300), owner });

/** `versions`: those of the signed documents actually read. */
export function envelopeOf(artifact, order, openItems = [],
  versions = {}) {
  return { artifact, client: order.client, version: 1, date: today(),
    author: PRODUCER[artifact], status: 'in-review', reviews: [],
    builtFrom: BUILT_FROM[artifact].map((a) =>
      ({ artifact: a, version: versions[a] ?? 1 })), openItems, handOff: [] };
}

/** Text cut to a field's size: recorded, never refused. */
export function fit(text, max, cuts, field) {
  const t = String(text ?? '').trim();
  if (t.length <= max) return t;
  cuts?.push(`${field}: cut from ${t.length} to ${max} characters`);
  return `${t.slice(0, max - 1).trimEnd()}…`;
}
