// WebGL availability check, run before a Canvas is ever mounted.
export function hasWebGL(): boolean {
  const params = new URLSearchParams(location.search);
  if (params.get('webgl') === 'off') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return gl !== null;
  } catch {
    return false;
  }
}
