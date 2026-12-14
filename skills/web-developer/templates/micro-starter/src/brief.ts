// The brief form: validation, toggles, tabs and the send button.
import { statefulButton } from './button';
import { field, toggle, tabs } from './inputs';
import { wait } from './motion';

// Set to the real endpoint when the form is wired to a CRM or mailbox.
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
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Add an email');
    if (!SUBMIT_URL) { await wait(900); return; }
    const res = await fetch(SUBMIT_URL, {
      method: 'POST', body: new FormData(form) });
    if (!res.ok) throw new Error('Could not send. Retry');
  });
}
