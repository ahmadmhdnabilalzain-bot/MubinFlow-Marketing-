// No imports on purpose: part of the entry chunk.
// Priority hints: the poster is the LCP image (high); the glb and HDR
// are needed soon but not for first paint (low); done before the scene
// mounts, so the module graph never waits on them.
export function prefetch(url, as, priority = 'low') {
  const l = document.createElement('link');
  Object.assign(l, { rel: 'preload', href: url, as });
  l.setAttribute('fetchpriority', priority);
  if (as === 'fetch') l.crossOrigin = 'anonymous';
  document.head.append(l);
}
