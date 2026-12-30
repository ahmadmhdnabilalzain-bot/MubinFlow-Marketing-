// Canvas painter: cover-fit a bitmap, redraw only when the frame moves.
export function makePainter(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let last = null;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h; last = null;
    }
  };
  const paint = (bmp) => {
    if (!bmp || bmp === last) return false;
    size();
    const k = Math.max(canvas.width / bmp.width, canvas.height / bmp.height);
    const w = bmp.width * k, h = bmp.height * k;
    ctx.drawImage(bmp, (canvas.width - w) / 2, (canvas.height - h) / 2,
      w, h);
    last = bmp;
    return true;
  };
  return { paint, size, reset: () => { last = null; } };
}
