import { isLite } from '../lib/motion.js';

// Pointer drag with a ghost. The real card stays in the list as the
// live placeholder, so the layout is always the true drop result.

/** Which column and index is the point over? */
export function dropSlot(columns, x, y, dragged) {
  const under = document.elementFromPoint(x, y);
  const col = under?.closest('[data-day]');
  if (!col) return null;
  const list = col.querySelector('ul');
  const items = [...list.children].filter((n) => n !== dragged);
  let index = items.length;
  for (let i = 0; i < items.length; i++) {
    const r = items[i].getBoundingClientRect();
    if (y < r.top + r.height / 2) { index = i; break; }
  }
  return { day: Number(col.dataset.day), index };
}

/**
 * Start a drag. hooks: { move(day, index), drop(), cancel() }.
 * Returns nothing; cleans itself up on pointerup / Escape.
 */
export function startDrag(card, ev, columns, hooks) {
  const box = card.getBoundingClientRect();
  const dx = ev.clientX - box.left;
  const dy = ev.clientY - box.top;
  const ghost = makeGhost(card, box);
  let last = '';
  const onMove = (e) => {
    ghost.style.transform = `translate(${e.clientX - dx}px,`
      + `${e.clientY - dy}px) rotate(2deg)`;
    const slot = dropSlot(columns, e.clientX, e.clientY, card);
    const key = slot && `${slot.day}:${slot.index}`;
    if (slot && key !== last) { last = key; hooks.move(slot.day, slot.index); }
  };
  const end = (ok) => {
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerup', onUp);
    removeEventListener('keydown', onKey);
    document.body.classList.remove('is-dragging');
    settle(ghost, card, () => card.classList.remove('is-placeholder'));
    ok ? hooks.drop() : hooks.cancel();
  };
  const onUp = () => end(true);
  const onKey = (e) => { if (e.key === 'Escape') end(false); };
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp);
  addEventListener('keydown', onKey);
}

/** Clone the card as a floating ghost; dim the real one. */
function makeGhost(card, box) {
  const ghost = card.cloneNode(true);
  ghost.classList.add('ghost');
  ghost.style.cssText = `width:${box.width}px;left:0;top:0;`
    + `transform:translate(${box.left}px,${box.top}px) rotate(2deg)`;
  document.body.append(ghost);
  card.classList.add('is-placeholder');
  document.body.classList.add('is-dragging');
  return ghost;
}

/** Glide the ghost onto the placeholder, then remove it. */
function settle(ghost, card, done) {
  const r = card.getBoundingClientRect();
  const anim = ghost.animate([{ transform: ghost.style.transform },
    { transform: `translate(${r.left}px,${r.top}px) rotate(0deg)` }],
  { duration: isLite() ? 0 : 180, easing: 'ease-out', fill: 'forwards' });
  anim.onfinish = () => { ghost.remove(); done(); };
}
