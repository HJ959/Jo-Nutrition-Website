const DESKTOP = window.matchMedia('(min-width: 1368px)');

export function init() {
  const nav = document.querySelector('.topnav');
  const burger = document.getElementById('burger');
  if (!nav || !burger) return;

  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };

  burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      burger.focus();
    }
  });

  // Crossing the breakpoint (resize or rotate) always starts closed.
  DESKTOP.addEventListener('change', () => setOpen(false));
}
