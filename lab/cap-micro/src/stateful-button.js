// Loading to done (or error) button. Layout never changes: the
// button has a reserved width and one icon slot. The label slides
// out and in with transform and opacity; fill and glyph are CSS.
import { animate, move, wait, SPRING, reduced } from './motion.js';
import { STATE_ICON } from './icons.js';

async function swapLabel(btn, state) {
  const label = btn.querySelector('.btn__label');
  const key = `label${state[0].toUpperCase()}${state.slice(1)}`;
  if (!reduced()) {
    await animate(label, { opacity: 0, y: -8 },
      { duration: 0.09 }).finished;
  }
  btn.dataset.state = state;
  label.textContent = btn.dataset[key];
  await move(label, { opacity: [0, 1], y: [8, 0] }, SPRING.snap)
    .finished;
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
    await swapLabel(btn, 'loading');
    const ok = await task().then(() => true, () => false);
    btn.removeAttribute('aria-busy');
    await swapLabel(btn, ok ? 'done' : 'error');
    await wait(ok ? 1800 : 2400);
    await swapLabel(btn, 'idle');
    busy = false;
  });
}
