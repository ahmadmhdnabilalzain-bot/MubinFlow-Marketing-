// The shape of each document an agent submits: one JSON file per
// artifact, built from the contract into `org/shapes/`.
import { WIDTH } from './build-yaml.mjs';

export const SHAPES_DIR = 'org/shapes';
// Every text field carries a rule on control characters, written as a
// pattern that starts like this; the SKILL.md says it once instead.
const CONTROL = '^[^\\u0000-';

// The start of the calendar-date pattern, long and written as a format.
const LEAP = '^(?:(?:\\d\\d[2468][048]';

// The date and time of day pattern, written as a plain description.
const CLOCK = '^\\d{4}-\\d{2}-\\d{2} ([01]\\d|2[0-3]):[0-5]\\d$';

// Drops the control-character pattern; a date pattern becomes a format.
function strip(v) {
  if (Array.isArray(v)) return v.map(strip);
  if (v === null || typeof v !== 'object') return v;
  const out = {};
  for (const [k, x] of Object.entries(v)) {
    if (k === 'pattern' && typeof x === 'string'
      && x.startsWith(CONTROL)) continue;
    if (k === 'pattern' && typeof x === 'string' && x.startsWith(LEAP)) {
      out.format = 'date';
      continue;
    }
    if (k === 'pattern' && x === CLOCK) {
      out.description = 'YYYY-MM-DD HH:MM';
      continue;
    }
    if (k === '$schema') continue;
    out[k] = strip(x);
  }
  return out;
}

// A body that is only a reference to its definition becomes the definition.
function inlineRoot(body, defs) {
  const name = /^#\/\$defs\/(.+)$/.exec(body.$ref ?? '')?.[1];
  if (!name || !defs?.[name]) return { ...body, $defs: defs };
  const { [name]: root, ...rest } = defs;
  if (JSON.stringify(rest).includes(`#/$defs/${name}"`)) {
    return { ...body, $defs: defs };
  }
  return Object.keys(rest).length ? { ...root, $defs: rest } : root;
}

// The JSON Schema of a body, with the definitions it shares.
export function bodySchema(z, entry) {
  const js = z.toJSONSchema(entry.schema, { io: 'input', reused: 'ref' });
  const body = js.properties.body;
  return strip(js.$defs ? inlineRoot(body, js.$defs) : body);
}

// One line of JSON, spaces after commas and colons.
function flat(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(flat).join(', ')}]`;
  const rows = Object.entries(v)
    .map(([k, x]) => `${JSON.stringify(k)}: ${flat(x)}`);
  return `{${rows.join(', ')}}`;
}

// JSON as text: flat where it fits in WIDTH columns, else one per line.
// `used` is the columns taken before the value, `tail` those after it.
function render(v, indent, used, tail) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  const arr = Array.isArray(v);
  const one = flat(v);
  if (used + one.length + tail <= WIDTH || one.length <= 2) return one;
  const pad = ' '.repeat(indent + 2);
  const rows = (arr ? v.map((x) => [null, x]) : Object.entries(v))
    .map(([k, x]) => {
      const key = k === null ? '' : `${JSON.stringify(k)}: `;
      const at = indent + 2 + key.length;
      return pad + key + render(x, indent + 2, at, 1);
    });
  const end = ' '.repeat(indent) + (arr ? ']' : '}');
  return `${arr ? '[' : '{'}\n${rows.join(',\n')}\n${end}`;
}

export const jsonText = (v) => `${render(v, 0, 0, 0)}\n`;

// The text of `<artifact-id>.json`.
export function shapeFile(id, shape) {
  return jsonText({
    artifact: id,
    headings: Object.entries(shape.sections)
      .map(([heading, key]) => ({ heading, key })),
    headerKeys: shape.header ?? [],
    body: shape.body,
  });
}
