// Cheap probe, so a weak GPU never downloads the 3D chunk.
export function gpuLooksWeak() {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return 'no-webgl';
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|software|basic render/i.test(name)
    ? name : '';
}
