#!/usr/bin/env python3
"""Plants one fault at a time, records the failing test, restores the
file, and records the passing run (LEDGER 4lc). Run from the repository
root: python3 lab/w-no-gemini-arabic/plant.py"""
import pathlib, subprocess
ROOT = pathlib.Path('.').resolve()
OUT = ROOT / 'lab/w-no-gemini-arabic/proofs'
G = 'tools/no-gemini-arabic.test.mjs'
NT = 'node --test ' + G
VT = 'cd packages/media-gen && npx vitest run tests/'
R = 'org/runtime.json'
FAULTS = [
 ('1-gemini-arabic-seat', R,
  '"arabic-editor": "claude-sonnet-5-5"',
  '"arabic-editor": "gemini-4-neon"', NT),
 ('2-second-seat-not-opus', R, '"copywriter": "claude-sonnet-5-5",',
  '"copywriter": "claude-sonnet-5-5",\n    "arabic-second": "claude-sonnet-5-5",', NT),
 ('3-arabic-prompt-to-gemini', 'packages/media-gen/src/council-member.ts',
  'export type MarketingGeminiMemberConfig',
  'const PLANT = "gemini-4-neon"; const ar = "مخبز";\n'
  'export type MarketingGeminiMemberConfig', NT),
 ('4-pack-line-gemini-reads-arabic', 'skills/copywriter/SKILL.md',
  '# ', 'Gemini reads the Arabic and rates the accent.\n\n# ', NT),
 ('5-review-lets-arabic-through', 'packages/media-gen/src/gemini-review.ts',
  'if (ar) return ar;', '', VT + 'no-arabic-gemini.test.ts'),
 ('6-image-lets-arabic-through', 'packages/media-gen/src/google-image.ts',
  '    const ar = refuseArabic("a Google picture", sheet.prompt);\n'
  '    if (ar) return ar;\n', '', VT + 'no-arabic-gemini.test.ts'),
 ('7-film-lets-arabic-through', 'packages/media-gen/src/google-film.ts',
  '    const ar = refuseArabic("a Google film", sheet.prompt);\n'
  '    if (ar) return ar;\n', '', VT + 'no-arabic-gemini.test.ts'),
 ('8-transcript-lets-arabic-through', 'packages/media-gen/src/stt-gemini.ts',
  'if (isArabicCode(o.language)) return refuse(NO_ARABIC_TRANSCRIBER);',
  '', VT + 'no-arabic-gemini.test.ts'),
 ('9-cross-check-sends-arabic', 'packages/media-gen/src/stt-run.ts',
  'if (isArabicCode(o.language) || isArabicCode(main.transcript.language)',
  'if (false && isArabicCode(main.transcript.language)', VT + 'stt.test.ts'),

 ('10-gateway-role-check-removed', 'tools/lib/gemini-role.mjs',
  "  if (role === GEMINI_ROLE) return null;",
  "  return null;", 'node --test tools/gemini-role.test.mjs'),
 ('11-new-gemini-call-site', 'tools/lib/floor-run.mjs',
  '// The parts', "const x = 'mf-gemini-relay';\n// The parts", NT),
 ('12-pack-tells-role-to-call-gemini', 'skills/copywriter/SKILL.md',
  '# ', 'Check the draft with Gemini through the relay.\n\n# ', NT),
 ('13-seo-on-gemini-without-verdict', R,
  '"seo-specialist": "claude-sonnet-5-5"',
  '"seo-specialist": "gemini-4-neon"', NT),
 ('14-copywriter-on-gemini', R, '"copywriter": "claude-sonnet-5-5"',
  '"copywriter": "gemini-4-neon"', NT),
]
def run(cmd):
    p = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return p.returncode, (p.stdout + p.stderr)[-1800:]
for name, f, old, new, cmd in FAULTS:
    path = ROOT / f
    src = path.read_text(encoding='utf8')
    assert old in src, (name, old)
    path.write_text(src.replace(old, new, 1), encoding='utf8')
    try:
        bad, bout = run(cmd)
    finally:
        path.write_text(src, encoding='utf8')
    good, gout = run(cmd)
    (OUT / f'{name}.txt').write_text(
        f'fault: {name} in {f}\nplanted run exit {bad} (must not be 0)\n'
        f'{bout}\n\nrestored run exit {good} (must be 0)\n{gout}\n',
        encoding='utf8')
    print(name, 'fails' if bad else 'NOT CAUGHT', 'then',
          'passes' if good == 0 else 'STILL FAILS')
