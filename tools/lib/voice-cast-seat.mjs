// The voice seat casts one voice from the rows the code rules allow,
// through the loop (action voice-over).
import { withUsage } from './usage.mjs';

/** The voice seat's pick, through the loop: { voice_id, reason }. */
export async function pickVoice({ o, rows, want }) {
  const { generateWith } = await import('./gen-loop-ports.mjs');
  const { claudeAsk } = await import('./claude-ask.mjs');
  const ask = o.ask ?? ((c) => withUsage({ job: o.job,
    step: `social-film-${c.step}`, role: 'generation-specialist',
    service: 'social-content', root: o.jobsRoot }, () => claudeAsk(c)));
  const lines = rows.map((v) => JSON.stringify({ voice_id: v.voice_id,
    name: v.name, age: v.age, gender: v.gender, accent: v.accent,
    use: v.use_case, description: v.description,
    notice_days: v.notice_period }));
  const r = await generateWith({ actions: ['voice-over'], service: 'social',
    id: `${o.job}:voice-cast`, kind: 'text', madeBy: 'gateway',
    task: 'Cast the one voice for this character of an advert: '
      + `${JSON.stringify(want)}. Pick from this list only. Answer with `
      + 'JSON only: {"voice_id": "", "reason": ""}.\n\n'
      + lines.join('\n') }, ask, { config: o.config,
    folder: { job: o.job, root: o.jobsRoot } });
  if (r.held) throw new Error('review held (4ts): no voice is cast');
  return JSON.parse(String(r.content).replace(/^```(json)?|```$/g, ''));
}
