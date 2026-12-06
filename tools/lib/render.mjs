// Shared by the generators: JSON as TypeScript, wrapped at 80 columns,
// and zod enums. Same rendering as tools/gen-org.mjs.
export const WIDTH = 80;
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

// `force` breaks the first level.
function render(v, indent, used, tail, force = false) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  const arr = Array.isArray(v);
  const entries = arr ? v.map((x) => [null, x]) : Object.entries(v);
  if (entries.length === 0) return arr ? '[]' : '{}';
  const parts = entries.map(([k, x]) => item(k, x, 0, 0, ''));
  const flat = arr ? `[${parts.join(', ')}]` : `{ ${parts.join(', ')} }`;
  if (!force && used + flat.length + tail.length <= WIDTH) return flat;
  const pad = ' '.repeat(indent + 2);
  const body = entries.map(([k, x]) =>
    pad + item(k, x, indent + 2, indent + 2, ',') + ',');
  const end = ' '.repeat(indent) + (arr ? ']' : '}');
  return `${arr ? '[' : '{'}\n${body.join('\n')}\n${end}`;
}

function item(key, x, indent, used, tail) {
  const name = key === null ? ''
    : `${IDENT.test(key) ? key : JSON.stringify(key)}: `;
  return name + render(x, indent, used + name.length, tail);
}

export function constant(name, rows) {
  return `export const ${name} = ${render(rows, 0, 0, ' as const;', true)}`
    + ' as const;\n';
}

export function zodType(name) {
  const line = `export type ${name} = z.infer<typeof ${name}>;`;
  return line.length <= WIDTH ? line + '\n'
    : `export type ${name} =\n  z.infer<typeof ${name}>;\n`;
}

export function zodEnum(name, ids, doc) {
  const head = `/** ${doc} */\nexport const ${name} = `;
  if (ids.length === 0) return `${head}z.never();\n${zodType(name)}`;
  const lines = ids.map((id) => `  ${JSON.stringify(id)},`).join('\n');
  return `${head}z.enum([\n${lines}\n]);\n${zodType(name)}`;
}
