// Header controls: theme select, motion toggle, phone menu.
import { store, osReducesMotion, apply } from './prefs.js';

export function initTheme() {
  const sel = document.getElementById('theme');
  const saved = store.get('theme');
  sel.value = saved === 'light' || saved === 'dark' ? saved : 'auto';
  sel.addEventListener('change', () => {
    const root = document.documentElement;
    if (sel.value === 'auto') delete root.dataset.theme;
    else root.dataset.theme = sel.value;
    store.set('theme', sel.value);
  });
}

export function initMotion(onChange) {
  const btn = document.getElementById('motion');
  const note = document.getElementById('motion-note');
  const paint = () => {
    const os = osReducesMotion();
    const on = os || store.get('motion') === 'reduced';
    btn.setAttribute('aria-pressed', String(on));
    btn.disabled = os;
    note.textContent = os ? 'Set by your device settings.'
      : 'Stops animation and the live 3D scene.';
  };
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    store.set('motion', on ? 'reduced' : 'full');
    paint();
    onChange(apply());
  });
  paint();
  return paint;
}

export function initMenu() {
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('menu-panel');
  nav.dataset.js = '';
  const set = (open) => {
    if (open) nav.dataset.open = ''; else delete nav.dataset.open;
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () =>
    set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => e.target.closest('a') && set(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.hasAttribute('data-open')) {
      set(false);
      btn.focus();
    }
  });
}
