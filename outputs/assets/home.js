(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const video = document.querySelector('.hero-video');
  if (video) {
    // Paint the lightweight poster first. Only stream footage while the hero is visible.
    let visible = true;
    function syncVideo() {
      if (document.hidden || !visible || reducedMotion.matches || navigator.connection?.saveData) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncVideo();
      }).observe(video);
    } else syncVideo();
    document.addEventListener('visibilitychange', syncVideo);
    reducedMotion.addEventListener('change', syncVideo);
  }

  if (!('IntersectionObserver' in window) || reducedMotion.matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('in-view');
      observer.unobserve(target);
    }
  }, { threshold: .15 });
  document.querySelectorAll('.guide-values, .trail-frame, .prep-route').forEach(el => observer.observe(el));
})();
