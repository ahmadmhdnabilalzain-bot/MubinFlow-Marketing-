#!/usr/bin/env python3
"""Plants one fault at a time, records the failing test, restores the
file, and records the passing run (LEDGER 4lc, 4kg). From the repository
root: python3 lab/w-arabic-fix/plant.py"""
import pathlib, subprocess
ROOT = pathlib.Path('.').resolve()
OUT = ROOT / 'lab/w-arabic-fix/proofs'
NT = 'node --test tools/no-gemini-arabic.test.mjs'
FT = 'node --test tools/fal-scribe.test.mjs'
MT = 'node --test tools/motion-notes.test.mjs'
VT = ('cd packages/media-gen && npx vitest run '
      'tests/no-arabic-gemini.test.ts')
DOOR = 'tools/lib/gemini-door.mjs'
FAULTS = [
 ('1-direct-relay-fetch', 'tools/lib/motion-gemini.mjs',
  'await geminiFetch(`${RELAY}', 'await fetch(`${RELAY}', NT),
 ('2-new-file-no-door', 'tools/lib/zz-plant.mjs', None,
  "const u = 'https://mf-gemini-relay.mubinflow.workers.dev/x';\n"
  "export const go = () => fetch(u);\n", NT),
 ('3-door-passes-arabic-letters', DOOR,
  '  if (LETTERS.test(text)) {', '  if (false && LETTERS.test(text)) {', NT),
 ('4-door-passes-arabic-code', DOOR,
  'if (k && LANG_KEY.test(k) && CODE.test(s.trim())) {',
  'if (false && k && LANG_KEY.test(k) && CODE.test(s.trim())) {', NT),
 ('5-door-passes-arabic-audio-ask', DOOR,
  '  if (mediaTask(url, json)', '  if (false && mediaTask(url, json)', NT),
 ('6-comments-count-as-code', 'tools/lib/no-gemini-arabic.mjs',
  "else if (raw.startsWith('//', i) && !/:$/.test(line)) break;",
  "else if (false) break;", NT),
 ('7-moved-file-fails', 'tools/lib/no-gemini-arabic.mjs',
  "const DOOR_IMPORT = /from\\s+['\"][^'\"]*gemini-door",
  "const DOOR_IMPORT = /from\\s+['\"]\\.\\/lib\\/gemini-door", NT),
 ('8-ts-adapter-skips-door', 'packages/media-gen/src/google-common.ts',
  '  assertDoor(req);\n  try {\n    res = await geminiHttp(c, req);',
  '  try {\n    res = await c.http(req);', VT),
 ('9-ts-door-passes-arabic', 'packages/media-gen/src/gemini-door.ts',
  '  if (hasArabicScript(text)) return SCRIPT;',
  '  if (false) return SCRIPT;', VT),
 ('10-fal-input-has-unknown-field', 'tools/lib/fal-scribe.mjs',
  'diarize: false, tag_audio_events: false,',
  'diarize: false, tag_audio_events: false, speakers: 2,', FT),
 ('11-fal-answer-drifts', 'tools/fixtures/fal-scribe-v2-example.json',
  '"language_code": "eng",', '"language_code": 7,', FT),
 ('12-direct-elevenlabs-call-back', 'tools/lib/motion-voice.mjs',
  "export const ARABIC_MIN_PROBABILITY = 0.5;",
  "export const ARABIC_MIN_PROBABILITY = 0.5;\n"
  "const URL_ = 'https://api.elevenlabs.io/v1/speech-to-text';", MT),
 ('13-voice-off-by-default', 'tools/lib/motion-gemini.mjs',
  'voiceAsk, withVoice = true }) {', 'voiceAsk, withVoice = false }) {', MT),
 ('14-armenian-read-as-arabic', 'tools/lib/motion-voice.mjs',
  '/^(ar|ara|arb|arz)([-_]|$)/i.test(language)',
  '/^(ar|ara)/.test(language)', FT),
]
def run(cmd):
    p = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return p.returncode, (p.stdout + p.stderr)[-1500:]
OUT.mkdir(parents=True, exist_ok=True)
for name, f, old, new, cmd in FAULTS:
    path = ROOT / f
    if old is None:
        path.write_text(new, encoding='utf8')
        src = None
    else:
        src = path.read_text(encoding='utf8')
        assert old in src, (name, old)
        path.write_text(src.replace(old, new, 1), encoding='utf8')
    try:
        bad, text = run(cmd)
    finally:
        if src is None: path.unlink()
        else: path.write_text(src, encoding='utf8')
    good, text2 = run(cmd)
    (OUT / f'{name}.txt').write_text(
        f'fault: {name} in {f}\ncommand: {cmd}\n'
        f'planted run exit {bad} (must be non-zero)\n{text}\n'
        f'--- restored run exit {good} (must be 0)\n{text2[-300:]}\n',
        encoding='utf8')
    print(f'{name}: planted exit {bad}, restored exit {good}')
    assert bad != 0 and good == 0, name
