// The one shape of a craft block's catalogue entry: what it is, when to
// use it, when not, the props it takes and the markup it needs (the
// `hint` the maker reads beside it).
export const num = (d, minimum, maximum, description) =>
  ({ type: 'number', default: d, minimum, maximum, description });

export function block(id, o) {
  return { id, package: 'tools/web-runtime', family: 'section',
    kind: 'mount', mount: id.replace(/-(\w)/g, (_, c) => c.toUpperCase()),
    what: `${o.what} Use when: ${o.use} Not when: ${o.not}`,
    props: { type: 'object', properties: o.props ?? {},
      additionalProperties: false },
    budget: { gzipBytes: o.bytes ?? 2400 },
    reducedMotion: o.still,
    rtl: { supported: true, how: o.rtl },
    fallback: o.fallback, needs: o.needs ?? ['none'],
    adapter: o.adapter, hint: o.hint };
}

/** The catalogue's own fields, without what only the runtime reads. */
export const described = (list) => list.map(({ adapter, hint, ...d }) => d);
