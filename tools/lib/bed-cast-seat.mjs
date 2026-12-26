// The film-editor seat picks a film's bed from the licensed library's tracks,
// or none, through the loop (action music-sound).
import { withUsage } from './usage.mjs';

/** The seat's pick: { id (null for none), reason }. */
export async function pickBed({ o, film, rows }) {
  const { generateWith } = await import('./gen-loop-ports.mjs');
  const { claudeAsk } = await import('./claude-ask.mjs');
  const ask = o.ask ?? ((c) => withUsage({ job: o.job,
    step: `social-film-${c.step}`, role: 'generation-specialist',
    service: 'social-content', root: o.jobsRoot }, () => claudeAsk(c)));
  const script = film.shots.map((s) => ({ scene: s.scene, line: s.line }));
  const lines = rows.map((r) => JSON.stringify({ id: r.id,
    mood: r.mood, title: r.title, about: r.about, seconds: r.seconds,
    bpm: r.bpm, lufs: r.lufs, energy: r.energy,
    silentStart: r.silentStart, silentEnd: r.silentEnd }));
  const r = await generateWith({ actions: ['music-sound'],
    service: 'social', id: `${o.job}:bed-cast`, kind: 'text',
    madeBy: 'gateway', task: 'Choose the music bed for this film of a '
      + `${film.sector ?? 'local'} business: ${JSON.stringify(script)}. `
      + 'Pick from this library only. No person has listened to these '
      + 'tracks: choose on the facts given (energy is dB in each tenth '
      + 'of the track; bpm null means no beat to cut on). A Ramadan '
      + 'film takes only a calm, soft bed (only those are listed). '
      + 'If none suits the script\'s mood, '
      + 'answer id null. '
      + 'Answer with JSON only: {"id": "", "reason": ""}.\n\n'
      + lines.join('\n') }, ask, { config: o.config,
    folder: { job: o.job, root: o.jobsRoot } });
  if (r.held) throw new Error('review held (4ts): no bed is picked');
  return JSON.parse(String(r.content).replace(/^```(json)?|```$/g, ''));
}
