(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const video = document.querySelector('.hero-video');
  function syncVideo() {
    if (!video) return;
    video.autoplay = !reducedMotion.matches;
    if (reducedMotion.matches) video.pause();
    else video.play().catch(() => {});
  }
  if (reducedMotion.matches) syncVideo();
  reducedMotion.addEventListener('change', syncVideo);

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
