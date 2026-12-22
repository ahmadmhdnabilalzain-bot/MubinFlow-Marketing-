// An example film, so the studio can draw the component with no client.
import { fallbackDirection } from './fallback';
import type { Film } from './film';
import type { Script } from './types';

const script: Script = {
  meet: { line: 'Your tools have never met.',
    systems: ['Orders', 'Stock', 'Invoices'], more: 'and many more' },
  carry: { line: "You're the messenger.", who: 'Client',
    message: 'Is my order ready?' },
  join: { line: 'Now they talk.', name: 'Example Trading' },
  cross: { line: 'Your client sees it.', title: 'Your order',
    steps: ['Received', 'Ready'] },
  close: { line: 'Met at last.', brand: 'Example', product: 'Trading',
    action: 'Ask us' } };

export const exampleFilm = (): Film => ({ d: fallbackDirection(script),
  s: script });
