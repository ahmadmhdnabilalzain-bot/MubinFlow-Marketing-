// Plain-text readout of what the page is doing. Debug aid and proof.
export function hudText(tier, h) {
  const rows = [`tier ${tier.name} | ${tier.gpu || 'no gl'}`];
  if (!h) return rows.concat('scene: not mounted (no GPU memory)').join('\n');
  const i = h.renderer.info;
  const lp = h.loop.stats;
  rows.push(`dpr ${h.dpr.toFixed(2)} (device ${devicePixelRatio})`,
    `frames ${lp.frames}, pauses ${lp.pauses}${lp.paused ? ' [paused]' : ''}`,
    `geo ${i.memory.geometries} tex ${i.memory.textures} `
    + `prog ${i.programs?.length ?? 0}`);
  if (h.budget) rows.push(`budget steps ${h.budget.trace.length}`
    + `${h.budget.locked ? ' [locked]' : ''}`);
  return rows.join('\n');
}
