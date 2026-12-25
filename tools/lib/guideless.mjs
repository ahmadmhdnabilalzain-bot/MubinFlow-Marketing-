// The guides line never reaches a reader (4zn): a model session's words
// and tool inputs are cleared of it before anything uses them.
import { takeFollowed } from "./actions.mjs";
import { WRITES } from "./worked-from.mjs";

function cleared(value, said) {
  if (typeof value === "string") {
    const got = takeFollowed(value);
    if (got.followed) said.push(got.followed);
    return got.text;
  }
  if (Array.isArray(value)) return value.map((x) => cleared(x, said));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([k, x]) =>
    [k, cleared(x, said)]));
}

async function once(session, r, said, wrote) {
  let worked = false;
  const end = await session.run({ ...r,
    emit: (e) => {
      if (e.kind !== "message") return r.emit(e);
      const text = cleared(e.text, said);
      if (text === "") return undefined;
      worked = true;
      return r.emit({ ...e, text });
    },
    ...(r.dispatch ? { dispatch: (name, input) => {
      worked = true;
      const clean = cleared(input, said);
      if (WRITES.has(name)) wrote.push(JSON.stringify(clean));
      return r.dispatch(name, clean);
    } } : {}) });
  return { end, worked };
}

const added = (a, b) => Object.fromEntries(Object.entries(b).map(([k, x]) =>
  [k, typeof x === "number" ? x + (a?.[k] ?? 0) : x]));

/** `session`, its guides line taken off; `followed` says what it named
 * and `wrote` what its writing tools were given, to check claims by.
 * A run that answered with the line alone is asked once more. */
export function guideless(session) {
  return { run: async (r) => {
    const said = [];
    const wrote = [];
    let { end, worked } = await once(session, r, said, wrote);
    if (!worked && said.length && end.reason === "finished") {
      const again = (await once(session, r, said, wrote)).end;
      end = { ...again, costMicros: again.costMicros + end.costMicros,
        usage: added(end.usage, again.usage) };
    }
    return said.length ? { ...end, followed: said.join("; "),
      wrote: wrote.join("\n") } : end;
  } };
}
