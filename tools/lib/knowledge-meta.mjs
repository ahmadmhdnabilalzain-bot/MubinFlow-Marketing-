// Free metadata of a knowledge section (W-RETRIEVAL): the service,
// segment, channel and asset kind it belongs to, and a short label
// that says what it is for. All of it is read from the pack's path,
// the heading path, the pack's services and the pool's segment: no
// model, no hand tagging. BM25 scores the label with the text, and a
// filter taken from the order and the step keeps only matching
// sections.

const SEGMENT_USE = {
  craft: 'how to make the work', taste: 'what good work looks like',
  studies: 'worked examples and studies', rules: 'rules that bind',
  'review-bar': 'how to review and judge the work',
  'order-steps': 'the steps of an order',
};
const DIR_USE = { playbooks: 'a playbook', frameworks: 'a framework',
  checklists: 'a checklist', examples: 'an example',
  templates: 'a template', library: 'a library entry',
  references: 'a reference' };

// Channels and asset kinds are named by words of the path or heading.
const CHANNELS = [
  ['instagram', /\b(instagram|insta|reels?|ig)\b/],
  ['tiktok', /\btik-?tok\b/], ['linkedin', /\blinked-?in\b/],
  ['facebook', /\b(facebook|fb|meta (ads?|campaigns?))\b/],
  ['snapchat', /\bsnap(chat)?\b/], ['youtube', /\byou-?tube\b/],
  ['x', /\b(twitter|x posts?)\b/], ['whatsapp', /\bwhats-?app\b/],
  ['email', /\b(e-?mails?|newsletters?|edm)\b/],
  ['google', /\b(google ads?|search ads?|ppc|gbp|google business)\b/],
  ['pinterest', /\bpinterest\b/], ['telegram', /\btelegram\b/],
];
const KINDS = [
  ['logo', /\b(logos?|wordmarks?|monograms?|marks?)\b/],
  ['brand-kit',
    /\b(business kit|stationery|letterheads?|brand book|brand guidelines?)\b/],
  ['website', /\b(web-?sites?|landing pages?|web pages?|hero|site)\b/],
  ['carousel', /\bcarousels?\b/], ['reel', /\b(reels?|shorts?)\b/],
  ['video', /\b(videos?|films?|edit(ing)?|footage|storyboards?)\b/],
  ['photo', /\b(photos?|photography|shoots?|product shots?)\b/],
  ['post', /\b(posts?|captions?|stories|story)\b/],
  ['ad', /\b(ads?|boost|creatives?|campaigns?)\b/],
  ['email', /\b(e-?mails?|newsletters?|flows?)\b/],
  ['report', /\b(reports?|dashboards?|measurement|analytics)\b/],
  ['calendar', /\b(calendars?|schedul\w*|plan(ning)?)\b/],
  ['article', /\b(articles?|blogs?|content briefs?|answer blocks?)\b/],
  ['schema', /\b(schema|structured data|json-?ld|entity)\b/],
];

const spaced = (s) => s.toLowerCase().replace(/[/._-]+/g, ' ');
const names = (table, text) => table.filter(([, re]) => re.test(text))
  .map(([n]) => n);

/** The heading path of each section of a file: the headings above it
 * and its own, from the index's [line, level, heading] rows. */
export function headingPaths(rows) {
  const stack = [];
  return rows.map(([, level, heading]) => {
    while (stack.length && stack.at(-1).level >= level) stack.pop();
    if (level > 0) stack.push({ level, heading });
    return stack.map((s) => s.heading);
  });
}

/** What a section is for, from its pack-relative path. */
export function useOf(rel, segment) {
  const dir = rel.split('/')[0];
  const kind = DIR_USE[dir] ?? (rel === 'SKILL.md' ? 'the pack card'
    : 'a note');
  return `${kind} on ${SEGMENT_USE[segment] ?? 'the work'}`;
}

/** The metadata of one section. { pack, rel, headPath, services,
 * segment, agents }. Channel and kind are read from the path and
 * heading only, so a passing mention in the text tags nothing. */
export function metaOf(o) {
  // the pack's own name says what it makes (a logo designer's pack is
  // about logos) but not a channel (a PPC pack is not Google alone)
  const own = spaced(`${o.rel} ${(o.headPath ?? []).join(' ')}`);
  return { pack: o.pack, services: [...(o.services ?? [])],
    segment: o.segment ?? '', agents: [...(o.agents ?? [])],
    channels: names(CHANNELS, own),
    kinds: names(KINDS, `${spaced(o.pack)} ${own}`),
    use: useOf(o.rel, o.segment) };
}

/** The free context label of a section: one short line, scored by
 * BM25 with the text. Services are named only when it serves few. */
export function labelOf(meta, headPath = []) {
  const parts = [meta.services.length <= 3 ? meta.services.join(' ') : '',
    meta.pack.replace(/-/g, ' '), meta.agents.slice(0, 3).join(' '),
    headPath.join(' > '), meta.use, meta.segment,
    meta.channels.join(' '), meta.kinds.join(' ')];
  return parts.filter(Boolean).join(' | ');
}

const asList = (v) => (v === undefined ? [] : [].concat(v));

/** Whether a section passes a filter { service, segment, channel,
 * kind } (each a value or a list). A section with no channel or no
 * kind is general and passes any; a section tagged with others does
 * not. Service and segment are exact. */
export function passes(meta, f = {}) {
  const has = (want, have, open) => {
    const w = asList(want);
    return w.length === 0 || (open && have.length === 0)
      || w.some((x) => have.includes(x));
  };
  return has(f.service, meta.services, false)
    && has(f.segment, [meta.segment], false)
    && has(f.channel, meta.channels, true)
    && has(f.kind, meta.kinds, true);
}

/** The filter an order and its step give (LEDGER 4tz): the service of
 * the order, the step's segments, the channel and the asset kind of the
 * deliverable. Absent parts filter nothing. */
export function filterOf({ service, kind, channel, asset } = {}) {
  const segments = { make: ['craft', 'taste', 'studies', 'rules'],
    review: ['review-bar', 'taste', 'studies', 'rules'],
    plan: ['craft', 'studies', 'order-steps', 'rules'],
    study: ['studies', 'taste'] }[kind];
  return { ...(service ? { service } : {}),
    ...(segments ? { segment: segments } : {}),
    ...(channel ? { channel } : {}), ...(asset ? { kind: asset } : {}) };
}

/** The first channel and the first asset kind a text names (an
 * artifact id such as "instagram-reel-brief"), or undefined. */
export const channelOf = (text) => names(CHANNELS, spaced(text))[0];
export const assetOf = (text) => names(KINDS, spaced(text))[0];

/** The search scope of one task: the pool services of its job (given
 * as pool services), the segments of its step kind, and the channel
 * and asset kind its artifact names. A task naming none filters on
 * what it does name; none at all is no scope. */
export function scopeFor({ services = [], artifact = '', step = '' }) {
  const f = filterOf({ service: services.length ? services : undefined,
    kind: step, channel: channelOf(artifact), asset: assetOf(artifact) });
  return Object.keys(f).length ? f : undefined;
}
