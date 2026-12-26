// Rect sync: read every tracked element once per frame, in one batch,
// and convert to centred, y-up pixels (the GL camera's space).
export function readRects(els, vw, vh) {
  return els.map((el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left + r.width / 2 - vw / 2,
      y: -(r.top + r.height / 2 - vh / 2),
      w: r.width,
      h: r.height,
      visible: r.bottom > -80 && r.top < vh + 80 && r.width > 0,
    };
  });
}

// Viewport rect in the same space (for the full-screen hero).
export const screenRect = (vw, vh) => ({ x: 0, y: 0, w: vw, h: vh });
