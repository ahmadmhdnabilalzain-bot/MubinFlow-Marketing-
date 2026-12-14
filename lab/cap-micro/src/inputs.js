// Field validation, switch and segmented control.
import { animate, move, reduced, SPRING } from './motion.js';
import { FIELD_ICON } from './icons.js';

// UAE tax registration numbers are 15 digits.
export function trnField(root) {
  const input = root.querySelector('input');
  const box = root.querySelector('.field__box');
  const icon = root.querySelector('.field__icon');
  const hint = root.querySelector('.field__hint');
  const idle = hint.textContent;
  input.addEventListener('input', () => {
    const digits = input.value.replace(/\D/g, '').slice(0, 15);
    input.value = digits;
    if (!digits) return show('', idle);
    if (digits.length === 15) return show('valid', 'Looks right.');
    show('invalid', `${15 - digits.length} more digits needed.`);
  });
  function show(state, text) {
    const was = box.dataset.state;
    if (state) box.dataset.state = state; else delete box.dataset.state;
    icon.innerHTML = state ? FIELD_ICON(state === 'valid') : '';
    hint.textContent = text;
    if (state === 'invalid' && was !== 'invalid' && !reduced()) {
      animate(box, { x: [0, -5, 5, -3, 2, 0] }, { duration: 0.32 });
    }
  }
}

export function switchControl(btn, onChange = () => {}) {
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-checked') !== 'true';
    btn.setAttribute('aria-checked', String(on));
    onChange(on);
  });
}

// Tabs with a pill that springs between positions.
export function segmented(root, onSelect = () => {}) {
  const tabs = [...root.querySelectorAll('[role=tab]')];
  const pill = root.querySelector('.seg__pill');
  root.style.setProperty('--n', tabs.length);
  const place = (tab, instant) => {
    const to = { x: tab.offsetLeft - 4 };
    if (instant) return animate(pill, to, { duration: 0 });
    return move(pill, to, SPRING.soft);
  };
  const select = (tab, instant) => {
    tabs.forEach((t) => {
      t.setAttribute('aria-selected', String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
    });
    place(tab, instant);
    onSelect(tab);
  };
  tabs.forEach((t) => t.addEventListener('click', () => select(t)));
  root.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (i < 0 || !d) return;
    const next = tabs[(i + d + tabs.length) % tabs.length];
    next.focus();
    select(next);
  });
  const first = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
  select(first || tabs[0], true);
  addEventListener('resize', () => place(
    tabs.find((t) => t.getAttribute('aria-selected') === 'true'), true));
}
