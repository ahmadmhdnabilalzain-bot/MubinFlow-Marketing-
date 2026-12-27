"""Three test seams patched into a throwaway tree; restored after."""

SEAMS = [
    ('tools/lib/social-order-vet.mjs',
     ': await realPorts(c, o, a.dir) });',
     ': Object.assign(await realPorts(c, o, a.dir),'
     ' globalThis.zzOver ?? {}) });'),
    ('tools/lib/gen-loop-talk.mjs',
     "() => ask(ctx, step, model, handed(ctx, 'judge', task)));",
     "() => (globalThis.zzTalk = step,"
     " ask(ctx, step, model, handed(ctx, 'judge', task))));"),
]

NUMBER = """const numberOf = (day) => {
  const f = path.join(process.env.ORDER_DIR, 'numbers.json');
  const all = fs.existsSync(f)
    ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  all[day] ??= Object.keys(all).length + 1;
  fs.writeFileSync(f, JSON.stringify(all));
  return all[day];
};
export function standIns() {"""


def patch(file, old, new):
    with open(file) as f:
        text = f.read()
    if old not in text:
        raise SystemExit(f'seam moved in {file}')
    with open(file, 'w') as f:
        f.write(text.replace(old, new))


for seam in SEAMS:
    patch(*seam)
# the stand-in writer numbers a day the same way across restarts
STANDINS = 'tools/lib/social-rehearsal-standins.mjs'
patch(STANDINS, '++n))', 'numberOf(d)))')
patch(STANDINS, 'export function standIns() {', NUMBER)
