// Loading to done (or error) button. Width morphs with a spring;
// colour and icon are CSS states, so reduced motion keeps them.
import { move, wait, SPRING } from './motion.js';
import { STATE_ICON } from './icons.js';

const LABELS = ['idle', 'loading', 'done', 'error'];

// Swap content, then spring the width from old to new (FLIP).
async function setState(btn, state) {
  const from = btn.getBoundingClientRect().width;
  btn.dataset.state = state;
  btn.querySelector('.btn__label').textContent =
    btn.dataset[`label${state[0].toUpperCase()}${state.slice(1)}`];
  btn.style.width = '';
  const to = btn.getBoundingClientRect().width;
  if (Math.abs(from - to) < 1) return;
  await move(btn, { width: [`${from}px`, `${to}px`] }, SPRING.soft)
    .finished;
  btn.style.width = '';
}

// task() resolves for success, rejects for failure.
export function statefulButton(btn, task) {
  btn.insertAdjacentHTML('afterbegin',
    `<span class="btn__icon">${STATE_ICON}</span>`);
  btn.dataset.state = 'idle';
  let busy = false;
  btn.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    btn.setAttribute('aria-busy', 'true');
    await setState(btn, 'loading');
    const ok = await task().then(() => true, () => false);
    btn.removeAttribute('aria-busy');
    await setState(btn, ok ? 'done' : 'error');
    await wait(ok ? 1800 : 2400);
    await setState(btn, 'idle');
    busy = false;
  });
}

export { LABELS };
