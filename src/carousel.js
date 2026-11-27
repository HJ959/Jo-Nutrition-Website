const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initCarousels() {
  for (const root of document.querySelectorAll('.carousel')) {
    const track = root.querySelector('.carouselTrack');
    const [prev, next] = root.querySelectorAll('.carouselBtn');
    if (!track || !prev || !next) continue;

    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 1;
      prev.setAttribute('aria-disabled', String(track.scrollLeft <= 1));
      next.setAttribute('aria-disabled', String(track.scrollLeft >= max));
    };

    for (const btn of [prev, next]) {
      btn.addEventListener('click', () => {
        if (btn.getAttribute('aria-disabled') === 'true') return;
        const step = track.firstElementChild.offsetWidth;
        track.scrollBy({
          left: Number(btn.dataset.dir) * step,
          behavior: reduceMotion.matches ? 'auto' : 'smooth',
        });
      });
    }

    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
    root.classList.add('isReady');
  }
}
