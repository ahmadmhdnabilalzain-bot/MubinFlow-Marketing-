// Script injected before the page loads. It records Largest
// Contentful Paint, layout shift, frame times and the bytes a page
// uploads to WebGL. Everything stays in the page.
export const INIT_SCRIPT = `(() => {
  const j = window.__judge = { lcp: null, cls: 0, dts: [], on: false,
    glBytes: 0, glContexts: 0, gpuBytes: 0, gpuBuffers: 0,
    gpuTextures: 0,
    ev: {} };
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) j.lcp = e.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        if (!e.hadRecentInput) j.cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        if (!e.interactionId) continue;
        j.ev[e.interactionId] = Math.max(j.ev[e.interactionId] || 0,
          e.duration);
      }
    }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  } catch (_) {}
  let last = 0;
  const tick = (t) => {
    if (j.on && last) j.dts.push(t - last);
    last = t; requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const wrap = (proto, name, size) => {
    const f = proto && proto[name]; if (!f) return;
    proto[name] = function (...a) {
      try { j.glBytes += size(a) || 0; } catch (_) {}
      return f.apply(this, a);
    };
  };
  const buf = (a) => (a[1] && a[1].byteLength) || +a[1] || 0;
  const tex = (a) => {
    const s = a[5] && a[5].width ? a[5] : null;
    return s ? s.width * s.height * 4 : a[3] * a[4] * 4;
  };
  for (const C of [self.WebGLRenderingContext,
    self.WebGL2RenderingContext]) {
    if (!C) continue;
    wrap(C.prototype, 'bufferData', buf);
    wrap(C.prototype, 'texImage2D', tex);
    wrap(C.prototype, 'texStorage2D', (a) => a[3] * a[4] * 4);
  }
  const bpp = (f) => /64/.test(f) ? 8 : /^(r8|stencil8)/.test(f) ? 1
    : /^(rg8|r16)/.test(f) ? 2 : /^(bc|etc|astc)/.test(f) ? 1 : 4;
  const dim = (s) => Array.isArray(s) ? s
    : [s.width || 1, s.height || 1, s.depthOrArrayLayers || 1];
  const gpu = self.GPUDevice && self.GPUDevice.prototype;
  if (gpu) {
    const cb = gpu.createBuffer, ct = gpu.createTexture;
    gpu.createBuffer = function (d) {
      try { j.gpuBytes += d.size || 0; j.gpuBuffers++; } catch (_) {}
      return cb.call(this, d);
    };
    gpu.createTexture = function (d) {
      try {
        const [w, h, l] = dim(d.size), m = d.mipLevelCount || 1;
        j.gpuBytes += Math.round(w * h * (l || 1) * bpp(d.format || '')
          * (m > 1 ? 4 / 3 : 1));
        j.gpuTextures++;
      } catch (_) {}
      return ct.call(this, d);
    };
  }
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...r) {
    if (window.__noGL && /webgl/.test(t)) return null;
    const c = gc.call(this, t, ...r);
    if (c && /webgl/.test(t)) j.glContexts++;
    return c;
  };
})();`;
