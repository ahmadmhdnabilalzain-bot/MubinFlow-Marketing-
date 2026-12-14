// Team list, filter and detail routes, all in one document.
import { TEAM, row, detail, type Member } from './team';
import { transition, nameThem, clearNames } from './vt';

const GROUPS = ['All', 'Strategy', 'Craft', 'Delivery'];

function list(): string {
  const chips = GROUPS.map((g, i) => `<button class="chip"
    data-group="${g}" aria-pressed="${i === 0}">${g}</button>`).join('');
  return `<div class="chips" role="group" aria-label="Filter the team">
    ${chips}</div><ul class="tiles">${TEAM.map(
    (m) => `<li style="display:contents">${row(m)}</li>`).join('')}</ul>`;
}

export function teamView(view: HTMLElement): void {
  const route = () => {
    const m = location.hash.match(/^#\/team\/(\d+)/);
    return m ? Number(m[1]) : 0;
  };
  let current = -1;

  function paint(id: number): void {
    const m = TEAM.find((t) => t.id === id);
    view.innerHTML = m ? detail(m) : list();
    if (!m) view.querySelectorAll('.chip').forEach(
      (c) => c.addEventListener('click', () => filter(c as HTMLElement)));
  }

  async function filter(chip: HTMLElement): Promise<void> {
    const tiles = [...view.querySelectorAll<HTMLElement>('.tile')];
    nameThem(tiles.map((t) => [t, `t${t.dataset.id}`]));
    view.querySelectorAll('.chip').forEach(
      (c) => c.setAttribute('aria-pressed', String(c === chip)));
    const g = chip.dataset.group;
    await transition(() => tiles.forEach((t) => {
      t.hidden = g !== 'All' && t.dataset.group !== g;
    }));
    clearNames(tiles);
  }

  // The name is the shared element: row name <-> detail heading.
  const nameEl = (id: number, inDetail: boolean) => inDetail
    ? view.querySelector<HTMLElement>('.detail h2')
    : view.querySelector<HTMLElement>(`.tile[data-id="${id}"] .nm`);

  async function go(id: number): Promise<void> {
    if (id === current) return;
    const from = current;
    current = id;
    if (from < 0) { paint(id); return; }
    const showing = from !== 0;
    const old = nameEl(showing ? from : id, showing);
    if (old) old.style.viewTransitionName = 'hero';
    view.style.viewTransitionName = 'body';
    await transition(() => {
      paint(id);
      nameEl(id || from, id !== 0)?.style.setProperty(
        'view-transition-name', 'hero');
      if (id) view.scrollIntoView({ block: 'start' });
    }, [id === 0 ? 'back' : 'forward']);
    clearNames(view.querySelectorAll<HTMLElement>('.nm, h2'));
    view.style.viewTransitionName = '';
  }

  addEventListener('hashchange', () => { void go(route()); });
  void go(route());
}

export type { Member };
