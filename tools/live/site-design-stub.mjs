// The stand-in designer of a `--stub` rehearsal: it answers the site
// build's two questions (the site system once, then each page's plan)
// from the task's own words, so the gates and measures run on a real
// build without a model. The live proof's design is the model's.

/** A layout each listed section may take, never the same twice. */
function planOf(task) {
  let last = '';
  const sections = [...task.matchAll(/^section \d+: .*may use: (.+)$/gm)]
    .map(([, listed]) => {
      const can = listed.split(' ').filter((l) => l !== 'showcase');
      last = can.find((l) => l !== last) ?? can[0] ?? 'prose';
      return { layout: last, screen: null };
    });
  return { hero: 'type', heroScreen: null, sections, css: '' };
}

export const draft = async ({ task, prompt, model }) => {
  const asked = String(task ?? prompt);
  const json = asked.startsWith('Design the site system')
    ? { ground: 'light', accent: '#C9803A', scene: 'none', css: '' }
    : planOf(asked);
  return { text: JSON.stringify(json), model, costUsd: 0 };
};
