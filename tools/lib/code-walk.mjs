// A small walk over a Babel tree, with the chain of parents.

const SKIP = new Set(['loc', 'start', 'end', 'leadingComments',
  'trailingComments', 'innerComments', 'extra', 'errors', 'comments']);

export function walk(node, visit, parents = []) {
  visit(node, parents);
  const next = [...parents, node];
  for (const key of Object.keys(node)) {
    if (SKIP.has(key)) continue;
    for (const child of [node[key]].flat()) {
      if (child && typeof child.type === 'string') walk(child, visit, next);
    }
  }
}

/** The plain name of a member's property, or null when it is computed
 * from something that is not one literal string. */
export function nameOf(member) {
  const p = member.property;
  if (!member.computed) return p?.name ?? null;
  return p?.type === 'StringLiteral' ? p.value : null;
}
