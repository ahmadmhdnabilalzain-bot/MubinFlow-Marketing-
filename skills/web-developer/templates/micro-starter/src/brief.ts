// The brief form: validation, toggles, tabs and the send button.
import { statefulButton } from './button';
import { field, toggle, tabs } from './inputs';
import { choices, submit } from './submit';

// Set to the real endpoint when the form is wired to the form receiver.
const SUBMIT_URL = '';

export function brief(form: HTMLFormElement): void {
  field(form.querySelector('#trn') as HTMLElement, (v) => {
    const d = v.replace(/\D/g, '').slice(0, 15);
    (form.querySelector('#trn input') as HTMLInputElement).value = d;
    if (!d) return { state: '', text: '' };
    if (d.length === 15) return { state: 'valid', text: 'Looks right.' };
    return { state: 'invalid', text: `${15 - d.length} more digits.` };
  });
  form.querySelectorAll<HTMLElement>('[role=switch]').forEach(
    (t) => toggle(t));
  tabs(form.querySelector('#scope') as HTMLElement, (t) => {
    (form.querySelector('#scope-value') as HTMLInputElement).value =
      t.dataset.value ?? '';
  });
  statefulButton(form.querySelector('#send') as HTMLElement, async () => {
    const email = (form.querySelector('#email') as HTMLInputElement).value;
    const data = new FormData(form);
    choices(data, form.querySelectorAll('[role=switch]'));
    await submit(SUBMIT_URL, email, data);
  });
}
