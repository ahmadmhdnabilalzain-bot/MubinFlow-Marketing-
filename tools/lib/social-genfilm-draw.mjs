// The pictures of a film's parts: cast sheets, places and props, each
// judged before it is on file and made again at most twice with the fault
// named. A lead is chosen by the judge from three. The client's own
// product and any real person come from their photograph only.
import fs from 'node:fs';
import path from 'node:path';

/** A part that cannot be made: the film waits and says why. */
export class Held extends Error {}

const AGAIN = 2;
const LEAD_TAKES = 3;
const PLAIN = 'Photographed, not drawn. No text, no logos, no national '
  + 'dress and no flag.';
const SHEET = 'A cast sheet of one invented adult in one vertical picture '
  + 'on plain grey in even light: a large three-quarter face, the full '
  + 'front, the full back and these expressions:';
const PLACE = 'This place empty, nobody in it, seen at a three-quarter '
  + 'angle in real light:';
const ANGLES = ['three-quarter front', 'side', 'in use'];

const onFile = (dir, f) => typeof f === 'string'
  && fs.existsSync(path.join(dir, f));

/** One judged picture, or `{ why }` after the last refused try. */
async function judgedPicture(k, { kind, prompt, entry, refs }) {
  let ask = prompt;
  let why = '';
  for (let n = 0; n <= AGAIN; n += 1) {
    await k.pay(k.d.parts.price, `the ${kind} picture`);
    const got = await k.d.parts.picture({ kind, prompt: ask, entry, refs });
    const v = await k.d.parts.judge({ kind, bytes: got.bytes, entry });
    if (v.believed) return { bytes: got.bytes };
    why = v.change;
    ask = `${prompt} The last picture was refused: ${why}. Mend that.`;
  }
  return { why };
}

const put = (k, name, bytes) => {
  fs.writeFileSync(path.join(k.dir, name), bytes);
  return name;
};

/** The client's photograph of a real person or their own product. */
function photograph(k, entry, what) {
  const f = k.files?.[entry.photo];
  if (f?.kind !== 'photo') throw new Held(`ask the client for a photograph `
    + `of ${what}: it is never generated`);
  return fs.readFileSync(f.path);
}

async function sheetFor(k, c, lead) {
  const wear = (k.made.clothes ?? []).filter?.((x) => x.who === c.role)
    .map((x) => x.wear).join(', ');
  const prompt = `${SHEET} ${c.expressions ?? 'neutral and smiling'}. The `
    + `person: ${c.role}. ${c.look ?? k.film.speaker?.look ?? ''} Wearing: `
    + `${wear || 'plain work clothes'}. ${PLAIN}`;
  const tries = [];
  for (let n = 0; n < (lead ? LEAD_TAKES : 1); n += 1) {
    // a candidate that passed is filed, so a hold does not buy it again
    const name = `${k.id}-cast-${k.made.cast.indexOf(c) + 1}-try-${n + 1}`
      + '.png';
    if (onFile(k.dir, name)) {
      tries.push({ bytes: fs.readFileSync(path.join(k.dir, name)) });
      continue;
    }
    const got = await judgedPicture(k, { kind: 'cast', prompt, entry: c });
    if (got.bytes) put(k, name, got.bytes);
    tries.push(got);
  }
  const good = tries.filter((t) => t.bytes);
  if (!good.length) throw new Held(`cast "${c.role}" was refused: ${tries
    .at(-1).why}`);
  const i = good.length > 1 ? await k.d.parts.choose({ entry: c,
    look: k.made.look, pictures: good.map((t) => t.bytes) }) : 0;
  return (good[i] ?? good[0]).bytes;
}

export async function drawCast(k) {
  const cast = Array.isArray(k.made.cast) ? k.made.cast : [];
  const lead = cast.findIndex((c) => c.lead === true);
  for (const [i, c] of cast.entries()) {
    if (onFile(k.dir, c.sheet)) continue;
    const bytes = c.real ? photograph(k, c, c.role)
      : await sheetFor(k, c, i === Math.max(lead, 0));
    c.sheet = put(k, `${k.id}-cast-${i + 1}.png`, bytes);
    k.keep();
  }
}

export async function drawPlaces(k) {
  for (const [i, p] of (k.made.places ?? []).entries()) {
    if (onFile(k.dir, p.picture)) continue;
    const look = k.made.look ?? {};
    const got = await judgedPicture(k, { kind: 'place', entry: p,
      prompt: `${PLACE} ${p.name}. ${p.look ?? ''} Light: ${look.light}. `
        + `Colour: ${look.colour}. ${PLAIN}` });
    if (!got.bytes) throw new Held(`place "${p.name}" was refused: ${got
      .why}`);
    p.picture = put(k, `${k.id}-place-${i + 1}.png`, got.bytes);
    k.keep();
  }
}

export async function drawProps(k) {
  const props = Array.isArray(k.made.props) ? k.made.props : [];
  for (const [i, p] of props.entries()) {
    if (p.pictures?.length && p.pictures.every((f) => onFile(k.dir, f))) {
      continue;
    }
    const names = [];
    for (const [a, angle] of (p.client ? [''] : ANGLES).entries()) {
      const name = `${k.id}-prop-${i + 1}-${a + 1}.png`;
      if (!p.client && onFile(k.dir, name)) {
        names.push(name);
        continue;
      }
      let bytes;
      if (p.client) bytes = photograph(k, p, p.name);
      else {
        const got = await judgedPicture(k, { kind: 'prop', entry: p,
          prompt: `${p.name}, ${angle}: ${p.use}. ${p.look ?? ''} ${PLAIN}` });
        if (!got.bytes) throw new Held(`prop "${p.name}" was refused: ${got
          .why}`);
        bytes = got.bytes;
      }
      names.push(put(k, name, bytes));
    }
    p.pictures = names;
    k.keep();
  }
}
