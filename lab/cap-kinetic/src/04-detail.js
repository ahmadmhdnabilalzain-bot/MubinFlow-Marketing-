import { wireTransitions } from './lib/vt.js';
import { ready } from './lib/env.js';

wireTransitions((id) => document.querySelector(`article[data-id="${id}"]`));
ready();
