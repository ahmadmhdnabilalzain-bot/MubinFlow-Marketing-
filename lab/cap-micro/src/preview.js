// Header switch that forces reduced motion for previews. The real
// preference (prefers-reduced-motion) is honoured when it is unset.
export function motionPreview() {
  const btn = document.querySelector('#reduce');
  if (!btn) return;
  const root = document.documentElement;
  const param = new URLSearchParams(location.search).get('motion');
  if (param) root.dataset.motion = param;
  const sync = () => btn.setAttribute('aria-checked',
    String(root.dataset.motion === 'reduced'));
  btn.addEventListener('click', () => {
    root.dataset.motion = root.dataset.motion === 'reduced'
      ? 'full' : 'reduced';
    sync();
  });
  sync();
}
