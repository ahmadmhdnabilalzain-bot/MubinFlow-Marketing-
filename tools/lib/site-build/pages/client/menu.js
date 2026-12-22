// A link pressed in the open phone menu closes it, so a link to a place
// on this page shows that place. Without scripts the menu still opens and
// closes by its button.
(() => {
  const menu = document.getElementById('site-menu');
  menu?.addEventListener('click', (e) => {
    try {
      if (e.target.closest('a')) menu.hidePopover();
    } catch { /* not a popover in this browser: it is always open */ }
  });
})();
