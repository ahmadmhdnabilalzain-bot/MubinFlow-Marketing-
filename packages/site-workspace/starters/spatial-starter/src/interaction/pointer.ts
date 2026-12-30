// Shared pointer state, normalised to -1..1 (y up). One listener for
// the whole app; tilt, spotlight, displacement and cursor all read it.
import { createStore } from '../store';

export const pointerStore = createStore({
  x: 0, y: 0, px: 0, py: 0, active: false,
});

export function startPointer(): () => void {
  const move = (e: PointerEvent) => {
    pointerStore.set({
      x: (e.clientX / innerWidth) * 2 - 1,
      y: -((e.clientY / innerHeight) * 2 - 1),
      px: e.clientX,
      py: e.clientY,
      active: true,
    });
  };
  const leave = () => pointerStore.set({ active: false });
  addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  return () => {
    removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', leave);
  };
}

/** True on touch-first devices: the cursor follower stays hidden. */
export const isCoarse = () => matchMedia('(hover: none)').matches;
