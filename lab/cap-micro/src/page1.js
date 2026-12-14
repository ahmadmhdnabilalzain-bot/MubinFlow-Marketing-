import './tokens.css';
import './base.css';
import './controls.css';
import './controls2.css';
import './layout1.css';
import './cursor.css';
import { initLight } from './light.js';
import { statefulButton } from './stateful-button.js';
import { trnField, switchControl, segmented } from './inputs.js';
import { wait } from './motion.js';
import { motionPreview } from './preview.js';
import { enter } from './enter.js';
import { initCursor } from './cursor.js';
import { needleField } from './field.js';

initLight();
motionPreview();
enter();
initCursor();
needleField(document.querySelector('#field'));

const ok = () => wait(1300);
const fail = () => wait(1100).then(() => Promise.reject(new Error('x')));
statefulButton(document.querySelector('#send'), ok);
statefulButton(document.querySelector('#pay'), fail);
trnField(document.querySelector('#trn'));
switchControl(document.querySelector('#remind'));
switchControl(document.querySelector('#late'));
segmented(document.querySelector('#period'), (tab) => {
  document.querySelector('#total').textContent = tab.dataset.total;
});
window.__ready = true;
