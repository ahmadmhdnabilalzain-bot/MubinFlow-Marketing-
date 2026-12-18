# Plants each fault, runs the named tests, restores the file.
import json, pathlib, subprocess, sys
R = pathlib.Path(__file__).resolve().parents[2]
T = 'tests/council-metering-timing.test.ts'
RUN = ['npx', 'vitest', 'run']
plants = [
 ('metering wrapper removed', 'packages/runner/src/council-members.ts',
  '  return marketingMeteredSeat(m, {', '  return m; marketingMeteredSeat(m, {', [T]),
 ('Opus draft back to 150 s / 20 turns', 'org/council-claude-limits.json',
  '"opusSeconds": 180,\n        "turns": 60', '"opusSeconds": 150,\n        "turns": 20', [T]),
 ('hang guard of a plain ask removed', 'packages/runner/src/council-member.ts',
  'const hang = setTimeout(() => ctl.abort(),', 'const hang = setTimeout(() => undefined,', [T]),
 ('turn stop reported as seconds', 'packages/runner/src/runner.ts',
  'stop ??= `limit: ${cfg.limits.maxTurns} turns`;', '', ['tests/runner.test.ts']),
]
for name, f, a, b, tests in plants:
    p = R / f
    src = p.read_text()
    assert a in src, (name, 'anchor missing')
    p.write_text(src.replace(a, b, 1))
    try:
        r = subprocess.run(RUN + tests, cwd=R / 'packages/runner',
            capture_output=True, text=True)
    finally:
        p.write_text(src)
    print(f'{name}: {"FAILS (good)" if r.returncode else "PASSES (bad)"}')
r = subprocess.run(RUN + [T, 'tests/runner.test.ts'],
    cwd=R / 'packages/runner', capture_output=True, text=True)
print('restored:', 'passes' if r.returncode == 0 else 'FAILS')
