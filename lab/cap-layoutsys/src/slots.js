// Debug aid: print each container's live width on its slot badge.
const ro = new ResizeObserver((entries) => {
  for (const e of entries) {
    e.target.dataset.w = Math.round(e.contentRect.width);
  }
});
document.querySelectorAll('.slot').forEach((el) => ro.observe(el));
