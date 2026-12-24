import './tokens.css';
import './base.css';
import './controls.css';
import './controls2.css';
import './cursor.css';
import './vt.css';
import './page.css';
import { initLight } from './light';
import { initCursor } from './cursor';
import { enter } from './enter';
import { teamView } from './team-view';
import { brief } from './brief';

const $ = <T extends HTMLElement>(s: string) =>
  document.querySelector(s) as T;

initLight();
initCursor();
enter();
teamView($('#team-view'));
brief($<HTMLFormElement>('#brief-form'));
