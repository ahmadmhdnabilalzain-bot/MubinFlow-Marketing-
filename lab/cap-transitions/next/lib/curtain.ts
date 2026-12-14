import { animate } from 'motion';

const ease = [0.2, 0.7, 0.1, 1] as const;
const el = () => document.getElementById('curtain');

/** Exit half: a coloured curtain rises over the old page. */
export async function cover(colour: string) {
  const c = el();
  if (!c) return;
  c.style.background = colour;
  await animate(c, { y: ['101%', '0%'] }, { duration: 0.5, ease }).finished;
}

/** Enter half: called by template.tsx once the new page has mounted. */
export async function reveal() {
  const c = el();
  if (!c) return;
  await animate(c, { y: ['0%', '-101%'] }, { duration: 0.55, ease }).finished;
}
