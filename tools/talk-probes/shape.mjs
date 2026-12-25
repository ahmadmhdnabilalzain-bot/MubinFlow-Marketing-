// What a channel's probe must show, having run the channel's real
// function. A probe answers { block, confirmed, third }:
//   block      what the real gate says while the talk is not confirmed
//   confirmed  the talk the function left when the opener was content
//   third      the talk it left when the opener never was
const turns = (t, kind) => (t?.turns ?? []).filter((x) => x.kind === kind);

export function probeFaults(id, got, rounds = 3) {
  const out = [];
  const no = (ok, why) => { if (!ok) out.push(`${id}: ${why}`); };
  const { block, confirmed: c, third: t } = got ?? {};
  no((block ?? []).join(' ').includes('not confirmed'),
    'an unconfirmed talk does not block');
  no(c?.state === 'confirmed', 'the talk is not confirmed');
  no(turns(c, 'confirm').some((x) => x.by === c.asker),
    'the opener did not confirm it');
  // rounds 0: the answer is a decision already made, which the opener
  // can only confirm having; there is no round to refuse
  if (rounds === 0) return out;
  no(turns(t, 'again').length === rounds && turns(t, 'ruling').length === 1,
    `no round ${rounds} that goes up to a ruling`);
  // one who opened the talk and decided it confirms nothing of their own
  const sides = t?.ruler === t?.asker ? 1 : 2;
  no(t?.state === 'confirmed' && new Set(turns(t, 'confirm')
    .map((x) => x.by)).size === sides, 'the ruling is not confirmed by both');
  return out;
}
