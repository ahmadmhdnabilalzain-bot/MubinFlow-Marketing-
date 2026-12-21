// Free proof of the motion graphics craft (W-CRAFT-PACK, motion
// graphics): two UAE briefs go through the real order seam. The writer
// is told the craft lines; each plan names the lines it used; the seam
// accepts it, builds the composition, and the plate prompts come from
// the real prompt builder. A third plan with a made-up line shows the
// refusal. No model call, no render, no spend. Run:
//   node --import tsx tools/craft-motion-proof.mjs
import { craftLines } from './lib/craft-lines.mjs';
import { buildComposition, catalogueSummary, motionRefusal }
  from './lib/social-motion.mjs';
import { buildPrompt }
  from '../packages/media-gen/src/prompt-build.ts';

const titles = new Map(craftLines().map((l) => [l.id, l.title]));
const cite = (ids) => ids.map((i) => `${i} ${titles.get(i) ?? '?'}`)
  .join('; ');
const text = (t, lang = 'en') => ({ text: t, lang });

const briefs = [
  { name: 'Dubai skin clinic, 15 s reel, English and Arabic',
    plate: { family: 'nano-banana', kind: 'background', aspect: '9:16',
      use: 'a vertical advertisement plate for a Dubai skin clinic',
      subject: 'a calm treatment room with a pale oak shelf and one '
        + 'white towel', scene: 'soft morning light, warm neutral tones',
      framing: 'wide, eye level, camera still',
      clean: { where: 'the lower third of the frame',
        colour: 'warm cream' } },
    motion: { family: 'brand', component: 'lower-third',
      props: { name: text('Dr Layla Haddad'),
        role: text('Consultant dermatologist') },
      craft: ['MG-T1', 'MG-T2', 'MG-T3', 'MG-T5', 'MG-G1', 'MG-L4',
        'MG-P2'] } },
  { name: 'Dubai Marina off-plan, 30 s reel, one figure',
    plate: { family: 'muse', mode: 'text', aspect: '9:16', seconds: 8,
      ending: 'reveal', sound: { mode: 'off' }, shots: [{ size: 'wide',
        move: 'push-in', speed: 'slow', subject: 'a tower at blue hour '
          + 'above a marina', action: 'the light on its glass warms '
          + 'floor by floor', endState: 'the sky above is calm and '
          + 'empty', light: 'blue hour' }], version: 1 },
    motion: { family: 'type-in-motion', component: 'counter',
      props: { from: 0, to: 42, suffix: text('floors'), size: 240,
        duration: 36, digits: 'western' },
      craft: ['MG-D1', 'MG-D3', 'MG-D4', 'MG-D5', 'MG-E2', 'MG-G2',
        'MG-P3'] } },
];

const cat = await catalogueSummary();
const told = [...titles.keys()].filter((i) => cat.includes(i));
console.log(`the writer is told ${told.length} of ${titles.size} craft `
  + 'lines in its step text');
for (const b of briefs) {
  console.log(`\n--- ${b.name}`);
  console.log(`craft: ${cite(b.motion.craft)}`);
  const why = await motionRefusal(b.motion);
  console.log(`seam: ${why.length ? 'REFUSED ' + why.join(' | ')
    : 'accepted'}`);
  if (!why.length) {
    const c = buildComposition(b.motion, '../assets/plates/check.png');
    console.log(`composition: ${c.tracks.map((t) => t.clips
      .map((k) => k.component).join('+')).join(' over ')}, `
      + `${c.canvas.width}x${c.canvas.height}, ${c.canvas.frames} frames`);
  }
  const p = buildPrompt(b.plate);
  console.log(p.ok ? `plate prompt (${b.plate.family}): ${p.prompt}\n`
    + `plate flags: ${p.warnings.map((w) => w.code).join(', ') || 'none'}`
    : `plate REFUSED ${JSON.stringify(p.refusals)}`);
}
console.log('\n--- a plan that cites a line the pack does not have');
const bad = { ...briefs[0].motion, craft: ['MG-T1', 'MG-Z9'] };
console.log(`seam: ${(await motionRefusal(bad)).join(' | ')}`);
