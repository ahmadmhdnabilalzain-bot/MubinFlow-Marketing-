// Turn Rhubarb mouth cues into shape key keyframes for Blender 5.3.
// The plan is computed here; the headless bpy job is written out for
// `blender -b scene.blend --python apply.py`.
//
//   node viseme-keys.mjs --cues cues.json --fps 30 --dry-run
//   node viseme-keys.mjs --cues cues.json --fps 30 --object Face \
//     --out apply.py [--save talk.blend]
//
// Cues: Rhubarb JSON {"mouthCues":[{"start":0,"end":0.2,"value":"X"}]}.
// Shapes A to H and X. X is the rest shape (the basis) and has no key.
// Shape keys are named PREFIX + letter, for example Mouth_A.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SHAPES = 'ABCDEFGHX';
const DEFAULTS = { lead: 0.08, minHold: 2, ramp: 1, startFrame: 1,
  prefix: 'Mouth_', rest: 'X' };
const FLAGS = { '--cues': 'cues', '--fps': 'fps', '--lead': 'lead',
  '--min-hold': 'minHold', '--ramp': 'ramp', '--start-frame': 'startFrame',
  '--object': 'object', '--prefix': 'prefix', '--rest': 'rest',
  '--save': 'save', '--out': 'out' };
const NUMBERS = ['fps', 'lead', 'minHold', 'ramp', 'startFrame'];

function check(o) {
  if (!o.cues) throw new Error('--cues is required');
  if (!(o.fps > 0)) throw new Error('--fps must be a positive number');
  if (!(o.minHold >= 1) || !(o.ramp >= 0)) {
    throw new Error('--min-hold must be at least 1 and --ramp 0 or more');
  }
  if (o.minHold <= o.ramp) throw new Error('--min-hold must exceed --ramp');
  if (!SHAPES.includes(o.rest) || o.rest.length !== 1) {
    throw new Error(`--rest must be one of ${SHAPES}`);
  }
  if (!o.dryRun && !o.object) throw new Error('--object is required');
  if (!o.dryRun && !o.out) throw new Error('--out is required');
  return o;
}

export function parseArgs(argv) {
  const o = { ...DEFAULTS, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') { o.dryRun = true; continue; }
    const key = FLAGS[a];
    if (!key || i + 1 >= argv.length) throw new Error(`bad argument: ${a}`);
    o[key] = NUMBERS.includes(key) ? Number(argv[++i]) : argv[++i];
  }
  return check(o);
}

export function loadCues(text) {
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data.mouthCues;
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('no mouthCues in the file');
  }
  const cues = list.map((c) => {
    const ok = SHAPES.includes(c.value) && c.end >= c.start;
    if (!ok) throw new Error(`bad cue: ${JSON.stringify(c)}`);
    return { start: Number(c.start), end: Number(c.end), value: c.value };
  });
  return cues.sort((a, b) => a.start - b.start);
}

function starts(cues, o) {
  const marks = [];
  for (const c of cues) {
    const f = Math.max(o.startFrame,
      o.startFrame + Math.round((c.start - o.lead) * o.fps));
    const last = marks[marks.length - 1];
    if (last && last.shape === c.value) continue;
    marks.push({ frame: last ? Math.max(f, last.frame + o.minHold) : f,
      shape: c.value });
  }
  return marks;
}

export function plan(cues, o) {
  const marks = starts(cues, o);
  const lastCue = cues[cues.length - 1];
  const endFrame = Math.max(
    o.startFrame + Math.round((lastCue.end - o.lead) * o.fps),
    marks[marks.length - 1].frame + o.minHold);
  const ev = new Map();
  const put = (frame, shape, value) => ev.set(`${frame}:${shape}`,
    [frame, shape, value]);
  marks.forEach((m, i) => {
    if (m.shape === o.rest) return;
    const next = i + 1 < marks.length ? marks[i + 1].frame : endFrame;
    put(Math.max(m.frame - o.ramp, 0), m.shape, 0);
    put(m.frame, m.shape, 1);
    put(next - o.ramp, m.shape, 1);
    put(next, m.shape, 0);
  });
  return [...ev.values()].sort((a, b) => a[0] - b[0]
    || a[1].localeCompare(b[1]));
}

export function bpyScript(events, o) {
  return [
    '# Written by viseme-keys.mjs. Run: blender -b scene.blend --python',
    'import bpy',
    `EVENTS = ${JSON.stringify(events)}`,
    `OBJECT = ${JSON.stringify(o.object)}`,
    `PREFIX = ${JSON.stringify(o.prefix)}`,
    `FPS = ${o.fps}`,
    `SAVE = ${JSON.stringify(o.save || '')}`,
    'scene = bpy.context.scene',
    'real = scene.render.fps / scene.render.fps_base',
    'if abs(real - FPS) > 0.01:',
    '    raise SystemExit("scene fps %.3f differs from %s" % (real, FPS))',
    'blocks = bpy.data.objects[OBJECT].data.shape_keys.key_blocks',
    'for frame, shape, value in EVENTS:',
    '    kb = blocks[PREFIX + shape]',
    '    kb.slider_min, kb.slider_max = 0.0, 1.0',
    '    kb.value = value',
    '    kb.keyframe_insert("value", frame=frame)',
    'key = bpy.data.objects[OBJECT].data.shape_keys',
    'for layer in key.animation_data.action.layers:',
    '    for strip in layer.strips:',
    '        for bag in strip.channelbags:',
    '            for fc in bag.fcurves:',
    '                for kp in fc.keyframe_points:',
    '                    kp.interpolation = "LINEAR"',
    'if SAVE:',
    '    bpy.ops.wm.save_as_mainfile(filepath=SAVE)',
    'print("keyed", len(EVENTS), "events on", OBJECT)',
    '',
  ].join('\n');
}

export function run(argv) {
  const o = parseArgs(argv);
  const cues = loadCues(fs.readFileSync(o.cues, 'utf8'));
  const events = plan(cues, o);
  if (o.dryRun) {
    return JSON.stringify({ fps: o.fps, cues: cues.length, events });
  }
  fs.writeFileSync(o.out, bpyScript(events, o));
  return `wrote ${o.out}: ${events.length} events`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
