// A page known to be light: one colour that changes every frame. The
// colour holds the frame number, so the screen itself can be read back.
export const LIGHT = `<!doctype html><title>light</title>
<body style="margin:0;overflow:hidden"><canvas id="c"></canvas><script>
c.width = innerWidth * devicePixelRatio;
c.height = innerHeight * devicePixelRatio;
c.style.width = '100vw'; c.style.height = '100vh';
const g = c.getContext('webgl2'); let n = 0;
(function f() {
  n++;
  g.clearColor((n & 255) / 255, ((n >> 8) & 255) / 255, 0.5, 1);
  g.clear(g.COLOR_BUFFER_BIT);
  requestAnimationFrame(f);
})();
</script>`;
