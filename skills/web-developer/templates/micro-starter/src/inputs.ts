// Underline field with live validation, typographic toggle, tabs.
import { animate, move, reduced, SPRING } from './motion';

const CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const WARN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
aria-hidden="true"><path d="M12 7v6M12 17h.01"/></svg>`;

export interface Check { state: '' | 'valid' | 'invalid'; text: string }

// check() maps the current value to a state and a hint.
export function field(root: HTMLElement, check: (v: string) => Check): void {
  const input = root.querySelector('input') as HTMLInputElement;
  const box = root.querySelector('.field__box') as HTMLElement;
  const icon = root.querySelector('.field__icon') as HTMLElement;
  const hint = root.querySelector('.field__hint') as HTMLElement;
  const rest = hint.textContent ?? '';
  input.addEventListener('input', () => {
    const r = check(input.value);
    const was = box.dataset.state;
    if (r.state) box.dataset.state = r.state; else delete box.dataset.state;
    icon.innerHTML = r.state === 'valid' ? CHECK
      : r.state === 'invalid' ? WARN : '';
    hint.textContent = r.text || rest;
    if (r.state === 'invalid' && was !== 'invalid' && !reduced()) {
      animate(box, { x: [0, -5, 5, -3, 2, 0] }, { duration: 0.32 });
    }
  });
}

export function toggle(
  btn: HTMLElement, onChange: (on: boolean) => void = () => {},
): void {
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-checked') !== 'true';
    btn.setAttribute('aria-checked', String(on));
    onChange(on);
  });
}

// Tabs with an underline that only translates (equal columns).
export function tabs(
  root: HTMLElement, onSelect: (tab: HTMLElement) => void = () => {},
): void {
  const list = [...root.querySelectorAll<HTMLElement>('[role=tab]')];
  const line = root.querySelector('.seg__pill') as HTMLElement;
  root.style.setProperty('--n', String(list.length));
  const place = (tab: HTMLElement, instant: boolean) => instant
    ? animate(line, { x: tab.offsetLeft }, { duration: 0 })
    : move(line, { x: tab.offsetLeft }, SPRING.soft);
  const current = () => list.find(
    (t) => t.getAttribute('aria-selected') === 'true') ?? list[0];
  const select = (tab: HTMLElement, instant = false) => {
    list.forEach((t) => {
      t.setAttribute('aria-selected', String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
    });
    place(tab, instant);
    onSelect(tab);
  };
  list.forEach((t) => t.addEventListener('click', () => select(t)));
  root.addEventListener('keydown', (e) => {
    const i = list.indexOf(document.activeElement as HTMLElement);
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (i < 0 || !d) return;
    const next = list[(i + d + list.length) % list.length];
    next.focus();
    select(next);
  });
  select(current(), true);
  addEventListener('resize', () => place(current(), true));
}
