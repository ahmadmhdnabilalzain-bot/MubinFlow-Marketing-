// Social team capacity: hours per week against productive hours.
export const HOURS = { static: 1.5, carousel: 3, reel: 5, story: 1,
  live: 6, creator: 2 };

export function capacity({ counts = {}, hours = {}, messages = 0,
  minutesPerMessage = 3, report = 2, planning = 2, meetings = 0,
  people = 1, productive = 30 }) {
  if (!(people > 0) || !(productive > 0)) {
    throw new Error('people and productive hours must be positive');
  }
  const h = { ...HOURS, ...hours };
  let total = report + planning + meetings
    + (messages * minutesPerMessage) / 60;
  for (const [k, n] of Object.entries(counts)) {
    if (!(k in h)) throw new Error(`unknown format: ${k}`);
    total += n * h[k];
  }
  total = Math.round(total * 10) / 10;
  const load = Math.round((total / (people * productive)) * 100);
  const flags = [];
  if (load > 85) flags.push('over-85-per-cent');
  if (load >= 100) flags.push('no-slack');
  if (messages === 0) flags.push('no-inbox-counted');
  return { total, load, flags };
}

if (process.argv[1] && process.argv[1].endsWith('capacity.mjs')) {
  const a = process.argv.slice(2);
  const get = (k) => {
    const i = a.indexOf(`--${k}`);
    return i < 0 ? undefined : Number(a[i + 1]);
  };
  const counts = {};
  for (const k of Object.keys(HOURS)) if (get(k)) counts[k] = get(k);
  console.log(JSON.stringify(capacity({ counts,
    messages: get('messages') || 0, people: get('people') || 1,
    productive: get('productive') || 30 })));
}
