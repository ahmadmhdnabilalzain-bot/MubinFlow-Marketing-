// A believable product shell: window bar, workspace nav, team avatars.
// Text and layout only; every label is sample content.
import { h } from './dom.js';

const NAV = ['Overview', 'Calendar', 'Reports', 'Brand kit', 'Inbox'];
const TEAM = ['RK', 'LM', 'SA'];

/** Wrap `root`: returns the body element to render the demo into. */
export function mountShell(root, { crumb, active }) {
  const body = h('div', { class: 'appbody' });
  root.append(h('div', { class: 'appwin enter' },
    h('div', { class: 'appbar' },
      h('span', { class: 'dots', 'aria-hidden': 'true' },
        h('i'), h('i'), h('i')),
      h('span', { class: 'crumb' }, 'Sample workspace', h('b', {}, ' / '),
        crumb),
      h('span', { class: 'team', 'aria-hidden': 'true' },
        ...TEAM.map((t) => h('i', {}, t)))),
    h('div', { class: 'appshell' },
      h('nav', { class: 'appnav', 'aria-label': 'Sample navigation' },
        ...NAV.map((n) => h('span', { class: 'navitem',
          'aria-current': n === active ? 'page' : null }, n))),
      body)));
  return body;
}
