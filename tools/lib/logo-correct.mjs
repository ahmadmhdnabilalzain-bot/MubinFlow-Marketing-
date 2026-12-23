// The client's factual corrections, put into the sheet the kit is built
// from (LEDGER 4rl): a model names the changed fields; only fields the
// sheet already has, of the same kind, are ever changed.

const kindOf = (v) => Array.isArray(v) ? 'list' : typeof v;

/** The changed fields laid over the sheet, or null when a field is new
 * or of another kind. */
export function laidOver(sheet, changes) {
  if (kindOf(changes) !== 'object' || changes === null) return null;
  const out = { ...sheet };
  for (const [k, v] of Object.entries(changes)) {
    if (!(k in sheet) || kindOf(sheet[k]) !== kindOf(v)) return null;
    if (kindOf(v) !== 'object') out[k] = v;
    else {
      const inner = laidOver(sheet[k], v);
      if (!inner) return null;
      out[k] = inner;
    }
  }
  return out;
}

const changesIn = (text) => {
  try {
    return JSON.parse(/\{[\s\S]*\}/.exec(text)[0]).sheet ?? null;
  } catch { return null; }
};

/** Writes the corrected sheet, or says why the step must wait. The same
 * words are put in once: a step run again finds them done. */
export async function correctSheet(st, ask, said) {
  const words = said.join('\n');
  if (st.get('corrected.json', null)?.words === words) return { ok: true };
  st.save('corrections.txt', said.join('\n'));
  const sheet = st.get('sheet.json');
  const task = `The sheet of a business:\n${JSON.stringify(sheet)}\n\n`
    + `The client corrects these facts:\n${said.join('\n')}\n\nReply `
    + 'with JSON holding only the fields that change, with their new '
    + 'values: {"sheet":{...}}. Change nothing the client did not say.';
  for (let n = 0; n < 3; n++) {
    const changes = changesIn(await ask(task));
    const next = changes && laidOver(sheet, changes);
    if (next && JSON.stringify(next) !== JSON.stringify(sheet)) {
      st.put('sheet.json', next);
      st.put('corrected.json', { words });
      return { ok: true };
    }
  }
  return { ok: false, code: 'failed',
    message: 'the correction could not be put into the sheet' };
}
