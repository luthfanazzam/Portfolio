(() => {
  const embedded = window.parent !== window && new URLSearchParams(location.search).get('in') === 'desktop';
  const root = document.documentElement;
  const base = root.dataset.portfolioBase ?? '';
  if (!embedded) {
    const path = base && location.pathname.startsWith(base + '/') ? location.pathname.slice(base.length) : location.pathname;
    root.dataset.portfolioView = path.split('/')[1] || 'overview';
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = () => {
      let preference;
      try { preference = localStorage.getItem('portfolio-theme'); } catch {}
      root.classList.toggle('portfolio-dark', preference ? preference === 'dark' : scheme.matches);
    };
    syncTheme();
    scheme.addEventListener('change', syncTheme);
    window.addEventListener('storage', event => {
      if (event.key === 'portfolio-theme' || event.key === null) syncTheme();
    });
    return;
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.target === '_blank') return;
    const href = link.getAttribute('href');
    if (href.startsWith('#')) return;
    const url = new URL(link.href);
    const path = base && url.pathname.startsWith(base + '/') ? url.pathname.slice(base.length) : url.pathname;
    if (url.origin !== location.origin || !/^\/(?:work(?:\/[^/]+)?|playground|about|contact)?\/?$/.test(path)) return;
    event.preventDefault();
    window.parent.postMessage({type: 'portfolio-navigation', path}, location.origin);
  });
})();
