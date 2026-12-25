// A planted ruling (tools/talk-ruled.test.mjs). Under TALK_PLANT every
// ruling a stand-in gives says the work does not stand, in words no code
// holds. What the stand-ins are asked after it shows whether the maker was
// handed those words. TALK_PLANT=same makes each stand-in then give what it
// gave before: a maker that changes nothing.
export const MARK = 'PLANTED-RULING 7Q: move the thing that was named';
export const seen = { ruled: 0, reached: 0, files: new Set(),
  at: new Set() };

// a ruling's call site is many awaits down
Error.stackTraceLimit = 80;
const mode = () => process.env.TALK_PLANT;
const json = (v) => { try { return JSON.parse(v); } catch { return null; } };
const textOf = (v) => (typeof v === 'string' ? v : v?.text);
const args = (a) => { try { return JSON.stringify(a) ?? ''; } catch {
  return ''; } };
const callers = () => [...new Error().stack.matchAll(
  /\/(tools\/(?!talk-probes)[\w./-]+?\.mjs):(\d+)/g)]
  .map((m) => ({ file: m[1], at: `${m[1]}:${m[2]}` }));

// `proceed` is how a ruling says the same where it has no `stands`
/** The stand-in's reply, with a ruling turned against the work. */
function turned(out, files) {
  const said = json(textOf(out)) ?? (typeof out === 'object' ? out : null);
  const flag = ['stands', 'proceed'].find((k) => typeof said?.[k]
    === 'boolean');
  if (!flag) return out;
  seen.ruled += 1;
  files.forEach((f) => {
    seen.files.add(f.file);
    seen.at.add(f.at);
  });
  const mine = { ...said, [flag]: false, words: MARK };
  if (typeof out === 'string') return JSON.stringify(mine);
  return 'text' in out ? { ...out, text: JSON.stringify(mine) } : mine;
}

/** `fn` under the plant; itself where nothing is planted. */
export function plant(fn) {
  if (!mode()) return fn;
  let last;
  return (...a) => {
    const files = callers();
    const after = seen.ruled > 0;
    const given = args(a);
    const out = (v) => {
      const have = typeof json(textOf(v))?.confirmed === 'boolean';
      if (after && !have && given.includes(MARK)) seen.reached += 1;
      if (after && !have && mode() === 'same' && last !== undefined) {
        return last;
      }
      if (!after && !have) last = v;
      return turned(v, files);
    };
    const r = fn(...a);
    return typeof r?.then === 'function' ? r.then(out) : out(r);
  };
}
