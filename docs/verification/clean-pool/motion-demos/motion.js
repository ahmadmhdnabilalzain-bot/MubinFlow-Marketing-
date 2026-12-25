import { animate, inView, motionValue, stagger, scroll } from 'motion';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cards = [...document.querySelectorAll('.row .card')];
if (calm) {
  document.body.classList.add('still');
  n.textContent = '42';
} else {
  // one sequence: count, then the three cards
  const count = motionValue(0);
  count.on('change', (v) => { n.textContent = Math.round(v); });
  animate([
    [count, 42, { duration: 1.2, ease: 'easeOut' }],
    [cards, { opacity: [0, 1], y: [40, 0] },
      { type: 'spring', bounce: 0.3, duration: 0.8, delay: stagger(0.09),
        at: '-0.6' }],
  ]);
  inView('#late', (el) => {
    animate(el, { opacity: [0, 1], x: [-60, 0] }, { duration: 0.6 });
  }, { amount: 0.6 });
  // progress of the whole page drives one thing
  scroll(animate('h1', { letterSpacing: ['0em', '0.06em'] },
    { ease: 'linear' }));
}
