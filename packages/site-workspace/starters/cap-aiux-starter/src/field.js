// Live canvas behind the page. Flowing lines whose amplitude follows
// the conversation: idle, streaming (a pulse per token), listening and
// speaking (a pulse per recognised or spoken word). Reduced motion draws
// one still frame per state change instead of animating.
const LEVEL = { idle: 0.22, streaming: 0.55, listening: 0.85,
  speaking: 0.75 };
const LINES = 9;

export function createField(canvas, { reduced }) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, state = 'idle', level = LEVEL.idle, kick = 0, raf = 0;
  const dpr = Math.min(devicePixelRatio || 1, 2);

  function size() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduced) draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const amp = (level * 0.5 + kick) * h * 0.09;
    for (let i = 0; i < LINES; i += 1) line(i, t, amp);
  }

  function line(i, t, amp) {
    const y0 = h * (0.18 + 0.72 * i / (LINES - 1));
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const k = x / w * 6.28;
      const y = y0 + Math.sin(k * 1.3 + t * 0.9 + i) * amp
        + Math.sin(k * 3.1 - t * 1.4 + i * 2) * amp * 0.4;
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    const hot = i === 3;
    ctx.strokeStyle = hot ? '#2b45e6' : 'rgba(22, 21, 26, .16)';
    ctx.lineWidth = hot ? 1.6 : 1;
    ctx.stroke();
  }

  function frame(ms) {
    level += (LEVEL[state] - level) * 0.05;
    kick *= 0.92;
    draw(ms / 1000);
    raf = requestAnimationFrame(frame);
  }

  addEventListener('resize', size);
  size();
  if (!reduced) raf = requestAnimationFrame(frame);
  return {
    setState(s) {
      state = s;
      if (reduced) { level = LEVEL[s]; draw(0); }
    },
    pulse(n = 0.5) { kick = Math.min(kick + n * 0.5, 1); },
    stop() { cancelAnimationFrame(raf); },
  };
}
