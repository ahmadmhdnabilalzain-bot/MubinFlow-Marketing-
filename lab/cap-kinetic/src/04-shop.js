import { wireTransitions } from './lib/vt.js';
import { ready } from './lib/env.js';

wireTransitions((id) => document.querySelector(`.card[data-id="${id}"]`));
ready();
