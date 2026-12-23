// The full-screen drawer: traps focus, closes on Escape, returns focus
// to its button, sets aria-expanded (G50).
const FOCUSABLE = "a[href], button:not([disabled])";

export function initMenu({ onLock }) {
  const drawer = document.getElementById("drawer");
  const open = document.querySelector("[data-menu]");
  if (!drawer || !open) return;
  let hide = 0;
  const close = () => {
    drawer.classList.remove("is-open");
    open.setAttribute("aria-expanded", "false");
    onLock(false);
    clearTimeout(hide);
    hide = setTimeout(() => { drawer.hidden = true; }, 600);
    open.focus();
  };
  const show = () => {
    clearTimeout(hide);
    drawer.hidden = false;
    drawer.getBoundingClientRect();
    drawer.classList.add("is-open");
    open.setAttribute("aria-expanded", "true");
    onLock(true);
    drawer.querySelector("a").focus();
  };
  open.addEventListener("click", show);
  drawer.querySelector("[data-menu-close]").addEventListener("click", close);
  drawer.addEventListener("click", (e) => {
    if (e.target.closest(".drawer__list a")) close();
  });
  drawer.addEventListener("keydown", (e) => {
    if (e.key === "Escape") return close();
    if (e.key !== "Tab") return;
    const items = [...drawer.querySelectorAll(FOCUSABLE)];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === items[0]) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); items[0].focus();
    }
  });
}
