(() => {
  const init = () => {
    window.lucide?.createIcons();
    const nav = document.getElementById('site-nav');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (nav) window.addEventListener('scroll', () => nav.classList.toggle('nav-scrolled', window.scrollY > 20), { passive: true });
    menuToggle?.addEventListener('click', () => {
      const open = !mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden', open);
      menuToggle.setAttribute('aria-expanded', String(!open));
    });
    mobileMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      menuToggle?.setAttribute('aria-expanded', 'false');
    }));
    const tabs = [...document.querySelectorAll('[data-tab]')];
    const panels = [...document.querySelectorAll('[data-panel]')];
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(item => item.setAttribute('aria-selected', 'false'));
      panels.forEach(panel => { panel.classList.add('hidden'); panel.classList.remove('panel'); });
      tab.setAttribute('aria-selected', 'true');
      const target = document.querySelector(`[data-panel="${tab.dataset.tab}"]`);
      if (!target) return;
      target.classList.remove('hidden');
      target.classList.add('panel');
      const offset = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 136);
      window.scrollTo({ top: offset, behavior: 'smooth' });
      window.lucide?.createIcons();
    }));
    document.querySelectorAll('.route-side a').forEach(link => link.addEventListener('click', () => {
      const owner = link.closest('.route-side');
      owner?.querySelectorAll('a').forEach(item => item.classList.remove('active'));
      link.classList.add('active');
    }));
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
