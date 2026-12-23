// Reports a press of a counted button: the event and the page's language,
// with an id for this page view so a double press counts once. No cookie
// and nothing stored.
(() => {
  const view = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-count]');
    if (!link) return;
    navigator.sendBeacon('/api/count', new URLSearchParams({
      event: link.dataset.count, language: link.dataset.lang,
      sendId: `${view}-${link.dataset.count}` }));
  });
})();
