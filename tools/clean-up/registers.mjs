// Takes the entries of removed files out of a JSON register, leaving the
// rest of the text as it was. An entry is a path in a list, a key that is
// a path, or a record whose "file" is one.
const space = (t, i) => i + t.slice(i).match(/^\s*/)[0].length;
const string = (t, i) => i + t.slice(i).match(/^"(?:\\.|[^"\\])*"/)[0]
  .length;

// the end of the value that starts at i; cuts found inside it are added
function value(t, i, gone, cuts) {
  if (t[i] === '"') return string(t, i);
  if (t[i] !== '{' && t[i] !== '[') {
    return i + t.slice(i).match(/^[^,\]}\s]+/)[0].length;
  }
  return members(t, i, gone, cuts);
}

function members(t, open, gone, cuts) {
  const keyed = t[open] === '{';
  const all = [];
  let i = space(t, open + 1);
  while (t[i] !== '}' && t[i] !== ']') {
    const from = i;
    let key;
    if (keyed) {
      key = JSON.parse(t.slice(i, string(t, i)));
      i = space(t, space(t, string(t, i)) + 1);
    }
    const at = i;
    const inner = [];
    i = value(t, i, gone, inner);
    const v = keyed ? null : JSON.parse(t.slice(at, i));
    const out = keyed ? gone.has(key) : gone.has(v) || gone.has(v?.file);
    all.push({ from, to: i, out, inner });
    i = space(t, i);
    if (t[i] === ',') i = space(t, i + 1);
  }
  spans(all, open, i, cuts);
  return i + 1;
}

// one cut for each run of leaving members, with the comma that goes too
function spans(all, open, close, cuts) {
  for (let a = 0; a < all.length; a += 1) {
    if (!all[a].out) {
      cuts.push(...all[a].inner);
      continue;
    }
    let b = a;
    while (all[b + 1]?.out) b += 1;
    if (all[b + 1]) cuts.push([all[a].from, all[b + 1].from]);
    else cuts.push([a ? all[a - 1].to : open + 1, a ? all[b].to : close]);
    a = b;
  }
}

export function dropEntries(text, gone) {
  const cuts = [];
  value(text, space(text, 0), gone, cuts);
  let out = text;
  for (const [a, b] of cuts.sort((x, y) => y[0] - x[0])) {
    out = out.slice(0, a) + out.slice(b);
  }
  JSON.parse(out);
  return out;
}
