// Loading to done (or error) button. Layout never changes: reserve
// the width in CSS, one icon slot, label swaps by transform+opacity.
import { animate, move, wait, SPRING, reduced } from './motion';

// One-colour menu icons as real type; the loading ring is a CSS border.
const ICON = `<span class="g arrow">&rarr;</span><span class="g ring"></span>
<span class="g tick">&check;</span><span class="g cross">&times;</span>`;

type State = 'idle' | 'loading' | 'done' | 'error';

async function swap(btn: HTMLElement, state: State): Promise<void> {
  const label = btn.querySelector('.btn__label') as HTMLElement;
  if (!reduced()) {
    await animate(label, { opacity: 0, y: -8 }, { duration: 0.09 })
      .finished;
  }
  btn.dataset.state = state;
  label.textContent = btn.dataset[`label${state[0].toUpperCase()}${
    state.slice(1)}`] ?? '';
  await move(label, { opacity: [0, 1], y: [8, 0] }, SPRING.snap).finished;
}

// task() resolves for success, rejects for failure; the rejection
// message becomes the error label when the button has data-error-from.
export function statefulButton(
  btn: HTMLElement, task: () => Promise<void>,
): void {
  btn.insertAdjacentHTML('afterbegin',
    `<span class="btn__icon" aria-hidden="true">${ICON}</span>`);
  btn.dataset.state = 'idle';
  let busy = false;
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    btn.setAttribute('aria-busy', 'true');
    await swap(btn, 'loading');
    let ok = true;
    try { await task(); } catch (err) {
      ok = false;
      if (err instanceof Error && err.message) {
        btn.dataset.labelError = err.message;
      }
    }
    btn.removeAttribute('aria-busy');
    await swap(btn, ok ? 'done' : 'error');
    await wait(ok ? 2200 : 2600);
    await swap(btn, 'idle');
    busy = false;
  });
}
